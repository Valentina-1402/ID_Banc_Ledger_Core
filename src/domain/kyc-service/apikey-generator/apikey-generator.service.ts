import { Injectable } from '@nestjs/common';
import { GenerateApiKeyDTO } from './dtos/generate-apikey.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class ApiKeyGeneratorService {
  constructor(private jwtService: JwtService) {}

  async generateApiKey(params: GenerateApiKeyDTO) {
    const current = new Date();
    return {
      apikey: await this.jwtService.signAsync(params),
      expiry_date: new Date(current.getTime() + 86400000),
    };
  }
}
