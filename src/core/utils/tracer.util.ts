import { tracer } from 'src/tracing';
import * as otel from '@opentelemetry/api';
import { Request, Response } from 'express';
import { Logger } from '@nestjs/common';

export default class Tracing {
  private static logger = new Logger('Tracing');

  /**
   * @member networkTracing
   * @param req
   * @param res
   *
   * Handles network tracing
   */
  static networkTracing(req: Request, res: Response) {
    // push to tracer
    tracer.startActiveSpan(
      `${req.method.toUpperCase()} ${req.baseUrl}`,
      (child) => {
        if (child.isRecording()) {
          child.setAttribute('http.method', req.method.toUpperCase());
          child.setAttribute('http.route', req.baseUrl);
          child.setAttribute('http.url', req.url);
          child.setAttribute('http.params', JSON.stringify(req.params));
          child.setAttribute('http.query', JSON.stringify(req.query));
          child.setAttribute('http.headers', JSON.stringify(req.headers));
          child.setAttribute('http.body', JSON.stringify(req.body));
          child.setAttribute('http.status', res.statusCode);
          child.setStatus({
            code: Number(res.statusCode),
            message: JSON.stringify(req.body),
          });
          child.end();
        }
      },
    );
  }

  /**
   * @member databaseTracing
   * @param sql
   * @param queryObject
   *
   * Handles database tracing
   */
  static databaseTracing(sql: string, queryObject: any) {
    // checks if it's allowed to trace database queries
    if (process.env.TRACE_DATABASE_QUERIES?.toUpperCase() == 'YES') {
      // remove logging function
      if (queryObject.logging) delete queryObject.logging;

      // continue if model and type exists.
      if (queryObject.model && queryObject.type) {
        const statement = sql.replace('Executing (default):', '').trim();
        // push to tracer
        tracer.startActiveSpan(
          `pg.query`,
          { kind: otel.SpanKind.CLIENT },
          (model) => {
            if (model.isRecording()) {
              model.setAttribute('db.system', 'postgresql');
              model.setAttribute('db.statement', statement);
              model.setAttribute('db.queryObject', JSON.stringify(queryObject));
              model.setAttribute('db.model', queryObject.model.name);
              model.end();
            }
          },
        );

        // log for development
        if (
          process.env.NODE_ENV === 'development' &&
          process.env.TRACE_DEVELOPMENT_DATABASE_QUERIES?.toUpperCase() == 'YES'
        )
          Tracing.logger.log(queryObject);
      }
    }
  }

  /**
   * @member codeTracing
   * @param trace '
   *
   * Handles code tracing for functions
   */
  static codeTracing() {
    // The implementation requirement for this is not clear.
  }
}
