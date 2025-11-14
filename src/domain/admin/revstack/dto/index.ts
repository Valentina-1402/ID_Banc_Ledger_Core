import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateRevstackBusinessBankAccountDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  accountId: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, type: String })
  accountName?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, type: String })
  accountNumber?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, type: String })
  bankCode?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, type: String })
  bankName?: string;
}

export class CreateRevstackBusinessBankAccountDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  accountName: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  accountNumber: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  bankName: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, type: String })
  bankCode?: string;
}

export class RevstackBusinessBankAccountDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  accountId: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  otpCode: string;
}

export class UpdateRevstackUserEmailDto {
  @IsNotEmpty()
  @IsEmail()
  @ApiProperty({ required: true, type: String })
  oldEmail: string;

  @IsNotEmpty()
  @IsEmail()
  @ApiProperty({ required: true, type: String })
  newEmail: string;
}
