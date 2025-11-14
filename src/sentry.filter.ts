import { Catch, ArgumentsHost } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import * as Sentry from '@sentry/node';
import { WithSentry } from '@sentry/nestjs';

@Catch()
export class SentryFilter extends BaseExceptionFilter {

  @WithSentry()
  catch(exception: unknown, host: ArgumentsHost) {
    Sentry.captureException(exception);
    super.catch(exception, host);
  }
}
