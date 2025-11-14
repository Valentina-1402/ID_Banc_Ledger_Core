import { Optional } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { IBS_BENEFICIARY_ACCOUNT_TYPE, IBS_USER_TYPE, IBS_USER_WALLET_PRIVILEGE_STATUS, IBS_WALLET_TRANSACTION_CATEGORY_STATUS, IBS_WALLET_TYPE } from 'src/core/types/enums';
import { ServiceChargeDto } from 'src/domain/wallet/dto/common.dto';
import { string } from 'yup';

export class RegisterIbsOrganizationDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  name: string;
  
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  phone: string;
  
  @IsString()
  @IsNotEmpty()
  @IsEmail()
  @ApiProperty({ required: true, type: String })
  emailAddress: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  ownerId: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Image file to upload',
  })
  logo: any;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  legalName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  tradingName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  companyName: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
  })
  tin?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
  })
  companyDoingBusinessAddress?: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  website: string;
}

export class InviteIbsOrganizationMemberDto {
  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  lastName?: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  url: string;

  @IsEnum(IBS_USER_TYPE)
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    enum: Object.values(IBS_USER_TYPE),
  })
  role: IBS_USER_TYPE;
}

export class CompleteIbsOrganizationMemberInvitationDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  phoneNumber: string;

  @ApiProperty({ required: true, type: String, example: '12gdft6222' })
  @IsString()
  @IsNotEmpty()
  password: string;
}

export class CreateIbsWalletDTO {

  @IsEnum(IBS_WALLET_TYPE)
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    enum: Object.values(IBS_WALLET_TYPE),
  })
  walletType: IBS_WALLET_TYPE;
}

export class CreateIbsWalletBeneficiaryDTO {
  @IsEnum(IBS_BENEFICIARY_ACCOUNT_TYPE)
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    enum: Object.values(IBS_BENEFICIARY_ACCOUNT_TYPE),
  })
  ibsAccountType: IBS_BENEFICIARY_ACCOUNT_TYPE;

  @ApiProperty({
    type: String,
    required: true,
  })
  accountName: string;

  @ApiProperty({
    type: String,
    required: true,
  })
  accountNumber: string;
  @ApiProperty({
    type: String,
    required: false,
  })

  bankName?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  bankCode?: string;
}

export class IbsWalletDetailsDto {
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
  IbsWalletId: string;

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

export class CreateIbsWalletTransactionCategoryDto {
  @ApiProperty({
    type: String,
    required: true,
  })
  IbsOrganizationId: string;

  @ApiProperty({
    type: String,
    required: true,
  })
  categoryTitle: string;
}

export class UpdateIbsWalletTransactionCategoryDto {
  @ApiProperty({
    type: String,
    required: true,
  })
  ibsWalletTransactionCategoryId: string;

  @ApiProperty({
    type: String,
    required: true,
  })
  IbsOrganizationId: string;

  @ApiProperty({
    type: String,
    required: true,
  })
  categoryTitle: string;

  @IsEnum(IBS_WALLET_TRANSACTION_CATEGORY_STATUS)
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    enum: Object.values(IBS_WALLET_TRANSACTION_CATEGORY_STATUS),
  })
  status: IBS_WALLET_TRANSACTION_CATEGORY_STATUS;
}

export class AddIbsWalletCategoryToTransactionDto {
  @ApiProperty({
    type: String,
    required: true,
  })
  categoryId: string;
}

export class UpdateIbsWalletTransactionToCategoryDto {
  @ApiProperty({
    type: String,
    required: true,
  })
  ibsWalletTransactionToCategoryId: string;

  @ApiProperty({
    type: String,
    required: true,
  })
  categoryId: string;
}

export class AddMemoToIbsWalletTransactionDto {
  @ApiProperty({
    type: String,
    required: true,
  })
  memo: string;
}

export class UpdateMemoToIbsWalletTransactionDto {
  @ApiProperty({
    type: String,
    required: true,
  })
  transactionMemoId: string;

  @ApiProperty({
    type: String,
    required: true,
  })
  memo: string;
}

export class assignUserToRoleDTO {
  @IsEnum(IBS_USER_TYPE)
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    enum: Object.values(IBS_USER_TYPE),
  })
  role: IBS_USER_TYPE;
}

export class AssignWalletPrivilegeToIbsUserDTO {
  @IsNotEmpty()
  @ApiProperty({ required: true, type: Boolean, example: true })
  @IsBoolean()
  canInitiateTransaction: boolean;

  @IsNotEmpty()
  @ApiProperty({ required: true, type: Boolean, example: true })
  @IsBoolean()
  canApproveTransaction: boolean;

  @IsNotEmpty()
  @ApiProperty({ required: true, type: Boolean, example: true })
  @IsBoolean()
  canCancelTransaction: boolean;
}

export class UpdateUserWalletPrivilegeToIbsUserDTO {
  @ApiProperty({
    type: String,
    required: true,
  })
  walletPrivilegeId: string;

  @IsNotEmpty()
  @ApiProperty({ required: true, type: Boolean, example: true })
  @IsBoolean()
  canInitiateTransaction: boolean;

  @IsNotEmpty()
  @ApiProperty({ required: true, type: Boolean, example: true })
  @IsBoolean()
  canApproveTransaction: boolean;

  @IsNotEmpty()
  @ApiProperty({ required: true, type: Boolean, example: true })
  @IsBoolean()
  canCancelTransaction: boolean;

  @IsEnum(IBS_USER_WALLET_PRIVILEGE_STATUS)
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    enum: Object.values(IBS_USER_WALLET_PRIVILEGE_STATUS),
  })
  status: IBS_USER_WALLET_PRIVILEGE_STATUS;
}

export class IbsFundTransferPayload {

  @ApiProperty({
    required: true,
    type: 'string',
  })
  ibsWalletId: string;

  @ApiProperty({
    type: 'string',
  })
  fromAccountNumber!: string;

  @ApiProperty({
    type: 'string',
  })
  toAccountNumber!: string;

  @ApiProperty({
    type: Number,
  })
  amount!: number;

  @ApiProperty({
    type: 'string',
  })
  coreUserId : string;

  @ApiProperty({
    type: Number,
  })
  transactionPin: string;

  @ApiProperty({
    type: 'string',
    required: false,
  })
  organizationId?: string;

  @ApiProperty({
    type: 'string',
    required: false,
  })
  ownerId?: string;

  @ApiProperty({
    type: () => ServiceChargeDto,
    required: false,
  })
  serviceCharge?: ServiceChargeDto;

  @ApiProperty({
    type: 'string',
    required: false,
  })
  clientRef?: string;
}
