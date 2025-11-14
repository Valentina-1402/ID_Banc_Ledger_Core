import { Module } from '@nestjs/common';
import { UtilityController } from './utility.controller';
import { UtilityService } from './utility.service';
import { ExportUtility } from './export';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';

@Module({
  controllers: [UtilityController],
  providers: [UtilityService, ExportUtility, SupabaseFileUploadService],
  exports: [ExportUtility, SupabaseFileUploadService],
})
export class UtilityModule {}
