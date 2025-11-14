import { Module } from '@nestjs/common';
import { CustomerUpgradeModule } from './customer-upgrade/customer-upgrade.module';
import { DocumentsVerificationsModule } from './documents-verifications/documents-verifications.module';
import { DocumentUploadModule } from './document-upload/document-upload.module';
import { ApiKeyGeneratorModule } from './apikey-generator/apikey-generator.module';

@Module({
  imports: [
    CustomerUpgradeModule,
    DocumentsVerificationsModule,
    DocumentUploadModule,
    ApiKeyGeneratorModule,
  ],
})
export class KycServiceModule {}
