import { Module } from '@nestjs/common';
import { DocumentsVerificationsService } from './documents-verifications.service';
import { DocumentsVerificationsController } from './documents-verifications.controller';
import { BvnVerificationController } from './bvn-verification.controller';
import { BvnVerificationService } from './bvn-verification.service';
import { DocumentsVerificationsRepo } from './documents-verifications.repository';
import { MonoLookupService } from '../services/mono-lookup.service';
import { SeamfixLookupService } from '../services/seamfix-lookup.service';

@Module({
  imports: [],
  controllers: [DocumentsVerificationsController, BvnVerificationController],
  providers: [
    BvnVerificationService,
    DocumentsVerificationsService,
    MonoLookupService,
    DocumentsVerificationsRepo,
    SeamfixLookupService
  ],
})
export class DocumentsVerificationsModule {}
