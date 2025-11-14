import { Injectable } from '@nestjs/common';
import { KycGenerateApiKeyDTO } from './dtos/kyc-generate-apikey.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class KycApiKeyGeneratorService {
  constructor(private jwtService: JwtService) {}

  async generateApiKey(params: KycGenerateApiKeyDTO) {
    return {
      apikey: await this.jwtService.signAsync(params, { noTimestamp: true }),
    };
  }
}
