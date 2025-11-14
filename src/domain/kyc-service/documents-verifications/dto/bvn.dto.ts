import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class BvnVerificationInitializationDto {
  @ApiProperty({ description: 'unique customer reference' })
  @IsString()
  customerReference: string;

  @ApiProperty({ example: '12345678901' })
  @IsString()
  bvn: string;
}

export enum BVN_SEND_CODE_METHOD {
  PHONE = 'phone',
  PHONE_1 = 'phone_1',
  ALTERNATE_PHONE = 'alternate_phone',
  EMAIL = 'email',
}
export class SendBvnVerificationCodeDto {
  @ApiProperty({ description: 'unique customer reference' })
  @IsString()
  customerReference: string;

  @ApiProperty({ example: '12345678901' })
  @IsString()
  bvn: string;

  @ApiProperty({
    description:
      'Selected method from initiate endpoint response external_service_response field.',
    enum: BVN_SEND_CODE_METHOD,
    type: () => BVN_SEND_CODE_METHOD,
    enumName: 'BVN_SEND_CODE_METHOD',
  })
  @IsEnum(BVN_SEND_CODE_METHOD)
  method: BVN_SEND_CODE_METHOD;

  @ApiProperty({
    description:
      'x-session-id from initiate endpoint response external_service_response field.',
  })
  @IsString()
  xSessionId: string;

  @ApiProperty({
    description: 'Is required when method is alternate_phone',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  phoneNumber?: string | undefined;
}

export class VerifyBvnDto {
  @ApiProperty({ description: 'unique customer reference' })
  @IsString()
  customerReference: string;

  @ApiProperty({ example: '12345678901' })
  @IsString()
  bvn: string;

  @ApiProperty({
    description:
      'x-session-id from initiate endpoint response external_service_response field.',
  })
  @IsString()
  xSessionId: string;

  @ApiProperty({
    description: 'OTP gotten via send-code endpoint',
    example: '123456',
  })
  @IsString()
  otp: string;
}
