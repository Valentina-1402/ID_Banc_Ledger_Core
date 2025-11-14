import {
  CallHandler,
  ExecutionContext,
  HttpStatus,
  NestInterceptor,
} from '@nestjs/common';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import {
  AuditAuth,
  AuditLogOutcomes,
} from 'src/domain/audit-log/audit-log.constants';
import {
  AuditAuthTypeNotFound,
  AuditEventNameNotFound,
  AuditOutcomeNotFound,
} from '../exceptions/audit.exception';

export type AuditDataTypes = {
  event: string;
  outcome?: string;
  description?: string;
};

export class AuditInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();

    // get data
    let auditData: AuditDataTypes | any = request.auditData ?? {};

    return next.handle().pipe(
      map((data) => {
        if (request.authType && request.auditService) {
          if (typeof auditData === 'function')
            auditData = auditData.call(this, data, request.body);

          const eventName = auditData?.event;

          if (!eventName) throw new AuditEventNameNotFound();

          const outcome =
            auditData.outcome ??
            (data.statusCode == HttpStatus.OK
              ? AuditLogOutcomes.SUCCESS
              : AuditLogOutcomes.FAILED);

          const outcomeAllowList = Object.values(AuditLogOutcomes);

          if (outcomeAllowList.indexOf(outcome) < 0)
            throw new AuditOutcomeNotFound(outcome);

          const authTypeAllowList = Object.values(AuditAuth);

          if (authTypeAllowList.indexOf(request.authType) < 0)
            throw new AuditAuthTypeNotFound(request.authType);

          const user = request.user;

          request.auditService.logAction({
            event: eventName,
            ipAddress: request.headers['x-forwarded-for']
              ? request.headers['x-forwarded-for']
              : '::',
            userId: request.authType == AuditAuth.NONE ? '' : user?.userId,
            user: user?.username,
            outcome,
            authType: request.authType,
            type: 'audit',
            description: auditData.description ?? '',
            body: request.body,
            url: request.originalUrl,
            param: request.params,
            query: request.query,
          });
        }

        return data;
      }),
    );
  }
}
