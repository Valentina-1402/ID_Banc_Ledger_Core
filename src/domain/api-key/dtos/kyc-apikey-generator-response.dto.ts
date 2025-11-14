import { ApiProperty } from '@nestjs/swagger';

export class KycGenerateApiKeyResponseDto {
  @ApiProperty({ description: 'your generated api key' })
  apikey: string;

  @ApiProperty({
    description:
      'the date and time the generated api key will expire. Note: regenerate another one with thesame details when it expires.',
  })
  expiryDate: Date;
}
