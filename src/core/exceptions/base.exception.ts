import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  BadRequestException,
  UnauthorizedException,
  ForbiddenException,
  NotFoundException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { AppInputException } from './app-input.exception';
import { AppException } from './app.exception';
import { ErrorRepresentation } from './error-represenstion';
import { ValidationErrorRepresentation } from './validation-error';
import { WithSentry } from '@sentry/nestjs';
import * as Sentry from '@sentry/nestjs';


@Catch()
export class BaseAppExceptionsFilter implements ExceptionFilter {
  constructor(private readonly httpAdapterHost?: HttpAdapterHost) {}

  private readonly logger = new Logger(BaseAppExceptionsFilter.name);
 
  @WithSentry()
  catch(error: Error, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse();
    let payload: ErrorRepresentation;
    let code: number;

    console.log('SHOWING HRE', error)
    Sentry.captureException(error);

    switch (true) {
      case error instanceof BadRequestException: {
        const ex = <any>error;
        payload = new ErrorRepresentation(
          error.message,
          ex.response.message as unknown as ValidationErrorRepresentation[],
        );
        code = 400;
        break;
      }
      case error instanceof AppInputException: {
        const ex = <AppInputException>error;
        payload = new ErrorRepresentation(error.message, ex.validationErrors);
        code = 400;
        break;
      }
      case error instanceof UnauthorizedException: {
        payload = new ErrorRepresentation(error.message);
        code = 401;
        break;
      }
      case error instanceof ForbiddenException: {
        payload = new ErrorRepresentation(error.message);
        code = 403;
        break;
      }
      case error instanceof NotFoundException: {
        payload = new ErrorRepresentation(error.message);
        code = 404;
        break;
      }
      case error instanceof InternalServerErrorException: {
        this.logger.error(error.message);
        payload = new ErrorRepresentation(error.message);
        code = 500;
        break;
      }
      case error instanceof AppException: {
        this.logger.error(error.message);
        payload = new ErrorRepresentation(error.message);
        code = 500;
        break;
      }
      default: {
        this.logger.error(error.message);
        payload = new ErrorRepresentation(
          'An error has occurred, unable to handle request!',
          [error.message],
        );
        code = 500;
      }
    }

    return response.status(code).json(payload);
  }
}
