import { Module } from '@nestjs/common';
import { AuditLogProvider } from './audit-log.provider';
import { DatabaseModule } from 'src/core/database/database.module';
import { UserModule } from '../user/user.module';
import { AuditLogController } from './audit-log.controller';

@Module({
  imports: [DatabaseModule, UserModule],
  providers: [...AuditLogProvider],
  exports: [...AuditLogProvider],
  controllers: [AuditLogController],
})
export class AuditLogModule {}
