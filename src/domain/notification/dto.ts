import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateWehookDto {
  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  appId: string;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  organizationId: string;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  webhookName: string;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  callbackUrl: string;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  secretKey: string;
}

export class UpdateWehookUrlDto {
  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  appId: string;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  organizationId: string;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  callbackUrl: string;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  hash: string;
}

export class WebhookResponseDto {
  @ApiProperty({
    type: 'string',
  })
  message: string;
}
