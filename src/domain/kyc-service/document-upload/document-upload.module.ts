import { Module } from '@nestjs/common';
import { DocumentUploadController } from './document-upload.controller';
import { DocumentUploadService } from './document-upload.service';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';

@Module({
  controllers: [DocumentUploadController],
  providers: [DocumentUploadService, SupabaseFileUploadService],
})
export class DocumentUploadModule {}
