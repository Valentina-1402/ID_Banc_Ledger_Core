import { SetMetadata, UseGuards, applyDecorators } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-guard';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { AuditLogGuard } from './guards/audit-log.guard';
import { AuditAuth } from './audit-log.constants';

// eslint-disable-next-line @typescript-eslint/ban-types
export function AuditLog(authType: string, auditData: Function) {
  let Guard = UseGuards(AuditLogGuard);

  if (authType == AuditAuth.JWT) Guard = UseGuards(JwtAuthGuard, AuditLogGuard);

  return applyDecorators(
    SetMetadata('authType', authType),
    SetMetadata('auditData', auditData),
    Guard,
    ApiBearerAuth(),
    ApiUnauthorizedResponse({ description: 'Unauthorized' }),
  );
}
