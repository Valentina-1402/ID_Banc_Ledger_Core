import { Module } from '@nestjs/common';
import { IdCardService } from './id-card.service';
import { IdCardController } from './id-card.controller';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';

@Module({
  controllers: [IdCardController],
  providers: [IdCardService, SupabaseFileUploadService],
})
export class IdCardModule {}
