import { Optional } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  IBS_USER_DEVICE_STATUS,
  IBS_USER_TYPE
} from 'src/core/types/enums/index';

export class RegisterIbsUserDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  organizationId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  ibsOrganizationId: string;

  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  userId: string;

  @ApiProperty({ required: true, enum: Object.values(IBS_USER_TYPE) })
  userRole: string;
}

export class createIbsUserDTO {
  @ApiProperty({ required: true, type: String, example: 'John' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ required: true, type: String, example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ required: true, type: String, example: 'doe@gmail.com' })
  @IsString()
  @IsNotEmpty()
  emailAddress: string;

  @ApiProperty({ required: true, type: String, example: '12gdft6222' })
  @IsString()
  @IsNotEmpty()
  password: string;

  @ApiProperty({ required: true, type: String, example: '09036452822' })
  @IsString()
  @IsNotEmpty()
  phoneNumber: string;
}

export class createIbsUserResponseDTO {
  @ApiProperty({ required: true, type: String, example: 'John' })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ required: true, type: String, example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ required: true, type: String, example: 'doe@gmail.com' })
  @IsString()
  @IsNotEmpty()
  accessToken: string;

  @ApiProperty({ required: true, type: String, example: '12gdft6222' })
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}

export class verifyIbsUserOtpDTO {
  @ApiProperty({ required: true, type: String, example: 'John' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ required: true, type: String, example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ required: true, type: String, example: 'doe@gmail.com' })
  @IsString()
  @IsNotEmpty()
  firstName?: string;

  @ApiProperty({ required: true, type: String, example: '12gdft6222' })
  @IsString()
  @IsNotEmpty()
  lastName?: string;

  @ApiProperty({ required: true, type: String, example: '12gdft6222' })
  @IsString()
  @IsNotEmpty()
  verified: boolean;
}

export class verifyDeviceOtpResponseDTO {
  @ApiProperty({ required: true, type: Boolean, example: true })
  @IsBoolean()
  verified: boolean;
}

export class VerifyUserOtpDto {
  @ApiProperty({ required: true, type: String, example: '000000'})
  @IsString()
  otpCode: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  id!: string;

  @IsNotEmpty()
  @IsEmail()
  @ApiProperty({ required: true, type: String })
  email!: string;
}

export class VerifyDeviceOtpDto {
  @ApiProperty({ required: true, type: String, example: '000000'})
  @IsString()
  otpCode: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  id!: string;

  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  ibsUserId!: string;
}

export class ibsEmailVerificationDTO {
  @ApiProperty({ required: true, type: String, example: 'doe@gmail.com' })
  @IsString()
  @IsNotEmpty()
  emailAddress: string;
}

export class ibsUserLoginDTO {
  @ApiProperty({ required: true, type: String, example: 'doe@gmail.com' })
  @IsString()
  @IsNotEmpty()
  emailAddress: string;

  @ApiProperty({ required: true, type: String, example: '12gdft6222' })
  @IsString()
  @IsNotEmpty()
  password: string;
}



export class ibsOTPVerificationDTO {
  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  otp: string;
}

export class ibsUserPermissionDTO {
  @ApiProperty({ required: true, type: String, example: '1111-e33-3344554' })
  @IsString()
  @IsNotEmpty()
  userPrivilegeId: string;

  @ApiProperty({ required: true, type: String, example: '1111-e33-3344554' })
  @IsString()
  @IsNotEmpty()
  privilegeId: string;

  @ApiProperty({ required: true, type: String, example: 'active' })
  @IsString()
  @IsNotEmpty()
  status: string;
}

export class ibsUserDeviceStatusDTO {
  @ApiProperty({ required: true, type: String, example: 'active' })
  @IsString()
  @IsNotEmpty()
  status: IBS_USER_DEVICE_STATUS;
}

export class verifyBeneficiaryDTO {
  @ApiProperty({ required: true, type: String, example: '1011' })
  @IsString()
  @IsNotEmpty()
  walletBeneficiaryId: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  otpId: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  otpCode: string;
  
}

export class ExternalBankDto {
  @ApiProperty({
    type: String,
  })
  accountNumber: string;

  @ApiProperty({
    type: String,
  })
  accountName: string;

  @ApiProperty({
    type: String,
  })
  bankName: string;

  @ApiProperty({
    type: String,
  })
  bankCode: string;
}

export class SendMoneyPayloadDto {
  @ApiProperty({
    type: String,
  })
  ibsUserId: string;

  @ApiProperty({
    type: String,
  })
  coreUserId: string;

  @ApiProperty({
    type: String,
  })
  ibsOrganizationId: string;

  @ApiProperty({
    type: String,
  })
  ibsWalletId: string;

  @ApiProperty({
    type: String,
  })
  transactionPin: string;

  @ApiProperty({
    type: String,
  })
  amount: number;

  @ApiProperty({
    type: ExternalBankDto,
    required: false,
  })
  toExternalAccount?: ExternalBankDto;

  @ApiProperty({
    type: String,
    required: false,
  })
  beneficiaryId?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  memo?: string;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  saveBeneficiary?: boolean;

  @ApiProperty({
    type: String,
    required: false,
  })
  attachmentUrl?: string;
}

export class ibsBusinessWalletDetailsDto {
  @ApiProperty({
    type: Number,
  })
  balance: number;

  @ApiProperty({
    type: String,
  })
  internalAccountNumber: string;

  @ApiProperty({
    type: String,
  })
  accountName: string;

  @ApiProperty({
    type: String,
  })
  schoolablePayBusinessWalletId: string;

  @ApiProperty({
    type: String,
  })
  walletId: string;

  @ApiProperty({
    type: String,
  })
  providerAccountNumber: string;

  @ApiProperty({
    type: String,
  })
  providerBankName: string;

  @ApiProperty({
    type: String,
  })
  providerBankCode: string;

  @ApiProperty({
    type: String,
  })
  userId: string;
}


