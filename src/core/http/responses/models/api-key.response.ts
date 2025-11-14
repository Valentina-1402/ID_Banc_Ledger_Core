import { ApiProperty } from '@nestjs/swagger';

export class ApiKeyResponse {
  @ApiProperty({ required: true, type: String })
  publicKey!: string;

  @ApiProperty({ required: true, type: String })
  privateKey!: string;
}

export class ApiKeysResponse {
  @ApiProperty({ required: true, type: () => ApiKeyResponse })
  testKeys: ApiKeyResponse;

  @ApiProperty({ required: true, type: () => ApiKeyResponse })
  liveKeys: ApiKeyResponse;
}
