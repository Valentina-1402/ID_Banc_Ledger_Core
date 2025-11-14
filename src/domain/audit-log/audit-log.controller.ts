import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuditLogService } from './audit-log.service';

@ApiTags('autit-log')
@Controller('audit-log')
export class AuditLogController {
  constructor(private readonly auditService: AuditLogService) {}
}
