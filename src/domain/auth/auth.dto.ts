import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class SignupDto {
  @IsEmail()
  @ApiProperty({ required: true, type: String })
  emailAddress!: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: true, type: String })
  phoneNumber?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  password!: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ required: false, type: String })
  firstName?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ required: false, type: String })
  lastName?: string;
}

export class LoginDto {
  @ApiPropertyOptional({ required: false, type: String })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ required: false, type: String })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ required: true, type: String })
  password!: string;
}

export class PhoneOtpLoginDto {
  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  phoneNumber!: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  otpCode!: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  otpId!: string;
}

export class PhoneLoginDto {
  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  phoneNumber!: string;
}

export class ResetPasswordOtpDto {
  @ApiPropertyOptional({ required: false, type: String })
  @IsString()
  @IsOptional()
  emailAddress!: string;

  @ApiPropertyOptional({ required: false, type: String })
  @IsString()
  @IsOptional()
  phoneNumber!: string;
}

export class ResetPasswordDto {
  @ApiProperty({ required: false, type: String })
  emailAddress!: string;

  @ApiProperty({ required: false, type: String })
  phoneNumber!: string;

  @ApiProperty({ required: true, type: String })
  newPassword!: string;

  @ApiProperty({ required: true, type: String })
  otpIdentifier!: string;

  @ApiProperty({ required: true, type: String })
  otpCode!: string;
}

export class UpdatePasswordDto {
  @ApiProperty({ required: true, type: String })
  emailAddress!: string;

  @ApiProperty({ required: true, type: String })
  newPassword!: string;

  @ApiProperty({ required: true, type: String })
  oldPassword!: string;
}

export class UpdateUserProfile {
  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  firstName!: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  lastName!: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  middleName!: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  phoneNumber!: string;
}

export class VerifyOtpDto {
  @ApiProperty({ required: true, type: String })
  otpCode!: string;

  @ApiProperty({ required: true, type: String })
  id!: string;
}

export class Setup2faDTO {
  @ApiProperty({ required: true, type: String })
  userId: string;
}

export class Verify2faDTO {
  // @ApiProperty({ required: true, type: String })
  // userId: string;

  @ApiProperty({ required: true, type: String })
  token: string;
}

export class Register2FADto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: true })
  userId: string;
}

export class Verify2FADto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: true })
  userId: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: true })
  token: string;
}
