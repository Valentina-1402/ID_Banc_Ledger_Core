/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { ConsoleLogger, Logger as Loggerr } from "@nestjs/common";
import {
  captureException,
  captureMessage,
  Exception,
  SeverityLevel,
} from "@sentry/nestjs";
import * as _ from "lodash";

class LoggerImplementation {
  serviceName: string;
  loggerr = new Loggerr();

  constructor(serviceName: string) {
    this.serviceName = serviceName;
  }

  error(payload: unknown | string | Error | Exception, context?: string): void {
    const data: { context?: string; message: string; stack?: string } = {
      context,
      message: <string>payload,
    };

    if (payload instanceof Error) {
      if (payload.name === "AbortError") return;

      data.message = payload.message;
      data.stack = payload.stack;
    }

    if (data.stack && data.context) {
      this.loggerr.error(data.message, data.stack, data.context);
    } else if (data.context) {
      this.loggerr.error(data.message, data.context);
    } else {
      this.loggerr.error(data.message);
    }

    this.relayToSentry(payload, "error");
  }

  log(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    message: any,
    context?: string,
  ): void {
    if (context) {
      this.loggerr.log(message, context);
    } else {
      this.loggerr.log(message);
    }

    this.relayToSentry(message, "log");
  }

  debug(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    message: any,
    context?: string,
  ): void {
    if (context) {
      this.loggerr.debug(message, context);
    } else {
      this.loggerr.debug(message);
    }

    this.relayToSentry(message, "log");
  }

  verbose(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    message: any,
    context?: string,
  ): void {
    if (context) {
      this.loggerr.verbose(message, context);
    } else {
      this.loggerr.verbose(message);
    }

    this.relayToSentry(message, "log");
  }

  private relayToSentry(
    payload: unknown | string | Error,
    severity: SeverityLevel,
  ): void {
    if (_.isString(payload)) {
      captureMessage(payload, severity);

      return;
    }

    const e = <Error>payload;

    captureException(e);
  }
}
export class LoggerSentry extends ConsoleLogger {
  override error(
    payload: unknown | string | Error | Exception,
    context?: string,
  ): void {
    const data: { context?: string; message: string; stack?: string } = {
      context,
      message: <string>payload,
    };

    if (payload instanceof Error) {
      if (payload.name === "AbortError") return;

      data.message = payload.message;
      data.stack = payload.stack;
    }

    if (data.stack && data.context) {
      super.error(data.message, data.stack, data.context);
    } else if (data.context) {
      super.error(data.message, data.context);
    } else {
      super.error(data.message);
    }

    this.relayToSentry(payload, "error");
  }

  private relayToSentry(
    payload: unknown | string | Error,
    severity: SeverityLevel,
  ): void {
    if (_.isString(payload)) {
      captureMessage(payload, severity);

      return;
    }

    const e = <Error>payload;

    captureException(e);
  }
}

export class IDBancSentryLogger extends ConsoleLogger {
  static logger = new IDBancSentryLogger();

  loggerImplmentation = new LoggerImplementation("IDBanc-Core");

  override error(
    payload: unknown | string | Error | Exception,
    context?: string,
  ): void {
    this.loggerImplmentation.error(payload, context);
  }

  override log(message: any, context?: string): void {
    this.loggerImplmentation.log(message, context);
  }

  override debug(message: any, context?: string): void {
    this.loggerImplmentation.debug(message, context);
  }

  override verbose(message: any, context?: string): void {
    this.loggerImplmentation.verbose(message, context);
  }
}
