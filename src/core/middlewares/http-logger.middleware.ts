import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import Tracing from '../utils/tracer.util';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private logger = new Logger(`HTTP`);
  use(req: Request, res: Response, next: NextFunction) {
    // log new request
    this.logger.log(
      `${req.method} / ${req.baseUrl.substring(1)} (Status : ${
        res.statusCode
      })`,
    );

    // add to tracer
    Tracing.networkTracing(req, res);

    // continue lifecycle
    next();
  }
}
