import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsBoolean,
  IsOptional,
  IsEmail,
  MaxLength,
} from 'class-validator';
export class AuthResponse {
  @ApiProperty({ required: true, type: String })
  accessToken: string;

  @ApiProperty({ required: true, type: String })
  refreshToken: string;

  @ApiProperty({ required: true, type: String })
  email?: string;

  @ApiProperty({ required: true, type: String })
  phoneNumber?: string;

  @ApiProperty({ required: true, type: String })
  userId: string;

  @ApiProperty({ required: true, type: String })
  type: string;

  @ApiProperty({ required: true, type: String })
  revstackUserId?: string;

  @ApiProperty({ required: true, type: String })
  ibsUserId?: string;

  @ApiProperty({ required: false, type: Boolean })
  emailVerified?: boolean;

  @ApiProperty({ required: false, type: Boolean })
  phoneVerified?: boolean;

  @ApiProperty({ required: false, type: String })
  gender?: string;

  @ApiProperty({ required: false, type: Boolean })
  isPinSet?: boolean;
}

export class VerifyPasswordDto {
  @ApiProperty({ required: true, type: String })
  @IsString()
  password: string;
}

export class VerifyPinDto {
  @ApiProperty({ required: true, type: String })
  @IsString()
  pin: string;
}

export class RefreshTokenDTO {
  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  refreshToken!: string;
}

export class CreateUserPin {
  @ApiProperty({ required: true, type: String })
  @IsString({ message: 'pin must be a string' })
  @MaxLength(4, { message: 'pin must be 4 characters' })
  pin: string;
}

export class ChangeUserPin {
  @ApiProperty({ required: true, type: String })
  @IsString({ message: 'pin must be a string' })
  @MaxLength(4, { message: 'pin must be 4 characters' })
  oldPin: string;

  @ApiProperty({ required: true, type: String })
  @IsString({ message: 'pin must be a string' })
  @MaxLength(4, { message: 'pin must be 4 characters' })
  pin: string;
}

export class UpdateUserDetailsDto {
  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  firstName: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  lastName: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  middleName: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  phoneNumber: string;
}

export class CurrentUserResponse {
  @ApiProperty({ required: true, type: String })
  email: string;

  @ApiProperty({ required: true, type: Boolean })
  twoFaEnabled: boolean;

  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: String })
  type: string;

  @ApiProperty({ required: true, type: String })
  lastName?: string;

  @ApiProperty({ required: true, type: String })
  firstName?: string;

  @ApiProperty({ required: true, type: String })
  middleName?: string;

  @ApiProperty({ required: true, type: String })
  phoneNumber?: string;

  @ApiProperty({ required: true, type: Boolean })
  isActive: boolean;

  @ApiProperty({ required: true, type: Boolean })
  twoFaVerified: boolean;
}

export class UserResponse {
  @ApiProperty({ required: true, type: String })
  email: string;

  // @ApiProperty({ required: true, type: Boolean })
  // twoFaEnabled: boolean;

  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: String })
  type: string;

  @ApiProperty({ required: true, type: String })
  lastName?: string;

  @ApiProperty({ required: true, type: String })
  firstName?: string;

  @ApiProperty({ required: true, type: String })
  middleName?: string;

  @ApiProperty({ required: true, type: String })
  phoneNumber?: string;

  @ApiProperty({ required: true, type: Boolean })
  isActive: boolean;

  // @ApiProperty({ required: true, type: Boolean })
  // twoFaVerified: boolean;
}

export class UpdateUserToAdminDTO {
  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ required: true, type: Boolean })
  @IsBoolean()
  @IsNotEmpty()
  activate: boolean;
}

export class UpdateUserInfoDTO {
  @ApiPropertyOptional({ required: false, type: String })
  @IsEmail()
  @IsOptional()
  email: string;

  @ApiPropertyOptional({ required: false, type: Boolean })
  @IsOptional()
  @IsBoolean()
  twoFaEnabled: boolean;

  @ApiPropertyOptional({ required: false, type: String })
  @IsOptional()
  @IsString()
  lastName: string;

  @ApiPropertyOptional({ required: false, type: String })
  @IsOptional()
  @IsString()
  firstName: string;

  @ApiPropertyOptional({ required: false, type: String })
  @IsOptional()
  @IsString()
  middleName: string;

  @ApiPropertyOptional({ required: false, type: String })
  @IsOptional()
  @IsString()
  phoneNumber: string;

  @ApiPropertyOptional({ required: false, type: Boolean })
  @IsBoolean()
  @IsOptional()
  isActive: boolean;

  @ApiPropertyOptional({ required: false, type: Boolean })
  @IsBoolean()
  @IsOptional()
  twoFaVerified: boolean;

  @ApiPropertyOptional({ required: false, enum: ['male', 'female', 'others'] })
  sex: string;
}
