import { Injectable, Logger } from '@nestjs/common';
import {
  AuditAuthTypeNotFound,
  AuditEventNameNotFound,
  AuditOutcomeNotFound,
} from 'src/core/exceptions/audit.exception';
import { AuditAuth, AuditLogOutcomes } from './audit-log.constants';

export type AuditLogCreateType = {
  event: string;
  ipAddress?: string;
  userId: string;
  user: string;
  outcome: string;
  description: string;
  body?: any;
  authType: string;
  type: string;
  url?: string;
  query?: any;
  param?: any;
};

@Injectable()
export class AuditLogService {
  private logger = new Logger('AuditLogService');

  async logAction(data: AuditLogCreateType) {
    const eventName = data?.event;

    if (!eventName) throw new AuditEventNameNotFound();

    const outcome: any = data.outcome ?? '';

    const outcomeAllowList = Object.values(AuditLogOutcomes);

    if (outcomeAllowList.indexOf(outcome) < 0)
      throw new AuditOutcomeNotFound(outcome);

    const authTypeAllowList = Object.values(AuditAuth);

    const authType: any = data.authType ?? '';

    if (authTypeAllowList.indexOf(authType) < 0)
      throw new AuditAuthTypeNotFound(authType);

    let logCreated = false;

    try {
      const createLog = true;
      // const createLog = await this.auditRepo.create(data);

      if (createLog) logCreated = true;
    } catch (e) {
      this.logger.debug(e);
    }

    return logCreated;
  }
}
