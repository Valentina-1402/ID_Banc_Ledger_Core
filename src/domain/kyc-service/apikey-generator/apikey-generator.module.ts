import { Module } from '@nestjs/common';
import { ApiKeyGeneratorController } from './apikey-generator.controller';
import { KycApiKeyGeneratorService } from 'src/domain/api-key/kyc-apikey-generator.service';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
      signOptions: { noTimestamp: true },
    }),
  ],
  controllers: [ApiKeyGeneratorController],
  providers: [KycApiKeyGeneratorService],
})
export class ApiKeyGeneratorModule {}
