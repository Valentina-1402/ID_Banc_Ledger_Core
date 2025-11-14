import { Module } from '@nestjs/common';
import { ApiKeyService } from './api-key.service';
import { TestApiKeyService } from './api-key-test.service';
import { APP_REPOSITORIES } from 'src/core/constants';
import ApiKeyModel from '../../core/database/models/api-key.model';
import { KycApiKeyGeneratorService } from './kyc-apikey-generator.service';
import { JwtModule } from '@nestjs/jwt';
import * as dotenv from 'dotenv';

dotenv.config({});

@Module({
  imports: [
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '24h' },
    }),
  ],
  exports: [ApiKeyService, KycApiKeyGeneratorService],
  providers: [
    ApiKeyService,
    KycApiKeyGeneratorService,
    TestApiKeyService,
    {
      provide: APP_REPOSITORIES.API_KEY,
      useValue: ApiKeyModel,
    },
  ],
})
export class ApiKeyModule {}
