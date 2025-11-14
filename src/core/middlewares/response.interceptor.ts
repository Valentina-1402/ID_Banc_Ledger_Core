import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class APIResponseTransformer implements NestInterceptor {
  intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Observable<any> | Promise<Observable<any>> {
    const response = context.switchToHttp().getResponse();
    const success = Number(String(response.statusCode)[0]) === 2;
    const message =
      Number(String(response.statusCode)[0]) === 2
        ? 'request successful'
        : 'an error occured';

    return next.handle().pipe(
      map((data) => ({
        data: data.data ? data.data : data,
        statusCode: response.statusCode,
        success,
        message: data.message ? data.message : message,
      })),
    );
  }
}
