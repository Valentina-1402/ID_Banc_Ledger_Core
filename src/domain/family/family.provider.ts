import { PaginationService } from 'src/core/utils/pagination';
import { FamilyService } from './family.service';
import { AuditLogService } from '../audit-log/audit-log.service';

export const FamilyProvider = [
  FamilyService,
  PaginationService,
  AuditLogService,
];
