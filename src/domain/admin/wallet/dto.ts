import { ApiProperty } from '@nestjs/swagger';
import {
  WalletOverdraftStatus,
  WalletTransactionStatus,
} from 'src/core/types/enums';
import { WALLET_KYC_TIER_LEVELS } from 'src/core/types/enums/kyc.service.enums';
import { VIRTUAL_ACCOUNT_SETTLEMENT_FREQUENCY } from 'src/core/types/enums/pos.enums';

export class ChargeWalletDto {
  @ApiProperty({ example: 50, type: Number, required: true })
  amount: number;

  @ApiProperty({
    example: 'Card Revenue charge',
    type: String,
    required: false,
  })
  memo?: string;

  @ApiProperty({ example: '53489405432', type: String, required: true })
  accountNumber: string;

  @ApiProperty({ example: '39489405432', type: String, required: true })
  creditAccountNumber: string;

  @ApiProperty({
    description: 'Optionally debit a lien placed on account number',
    type: String,
    required: false,
  })
  lienReference?: string;
}

export class FundWalletDto {
  @ApiProperty({ example: 50, type: Number, required: true })
  amount: number;

  @ApiProperty({ example: '53489405432', type: String, required: true })
  accountNumber: string;

  @ApiProperty({ example: '39489405432', type: String, required: true })
  debitAccountNumber: string;

  @ApiProperty({
    example: 'Fund wallet',
    type: String,
    required: false,
  })
  memo?: string;
}

export class InternalTransactionResponse {
  @ApiProperty({ type: Boolean, required: true })
  successful: boolean;

  @ApiProperty({ type: String, required: true })
  transactionId: string;
}

export class UpdateWalletTransactionStatusDto {
  @ApiProperty({ type: String, required: true })
  transactionId: string;

  @ApiProperty({ enum: Object.values(WalletTransactionStatus), required: true })
  status: WalletTransactionStatus;
}

export class UpdateSupabaseTransactionStatusDto {
  @ApiProperty({ type: String, required: true })
  transactionId: string;

  @ApiProperty({ type: String, required: true, example: 'success' })
  status: string;

  @ApiProperty({ type: String, required: true, example: 'inflow' })
  transactionType: string;
}

export class AggregateWalletBalanceQueryDto {
  @ApiProperty({ type: String, required: false })
  organizationId?: string;

  @ApiProperty({ type: String, required: false })
  ownerId?: string;

  @ApiProperty({ type: String, required: false })
  appId?: string;

  @ApiProperty({ type: String, required: false })
  payrollAppId?: string;
}

export class AggregateWalletBalanceQueryResponseDto {
  @ApiProperty({ type: Number, required: false })
  balance: number;
}

export class AggregateOverdraftWalletInterestQueryDto {
  @ApiProperty({ enum: WalletOverdraftStatus, required: false })
  status?: WalletOverdraftStatus;

  @ApiProperty({ type: String, required: false })
  overdraftProfileId?: string;
}

export class AggregateOverdraftWalletInterestQueryResponseDto {
  @ApiProperty({ type: Number, required: true })
  totalInterests: number;
}

export class AccruedInterestResponseDto {
  @ApiProperty({ type: Number, required: true })
  interest: number;
}

export class UpdateOverdraftWalletDto {
  @ApiProperty({ type: String, required: true })
  walletId: string;

  @ApiProperty({ type: Number, required: false })
  interestRate?: number;

  @ApiProperty({ type: Number, required: false })
  negativeLimit?: number;

  @ApiProperty({ type: Number, required: false })
  moratorium?: number;
}

export class ActivateOverdraftForWalletDto {
  @ApiProperty({ type: String, required: true })
  walletId: string;
}

export class BlockAccountPayload {
  @ApiProperty({
    type: 'string',
  })
  accountNumber!: string;
}

export class UnblockAccountPayload {
  @ApiProperty({
    type: 'string',
  })
  accountNumber!: string;
}

export class VirtualAccountExternalBankDetailDto {
  @ApiProperty({
    type: String,
  })
  bankCode: string;

  @ApiProperty({
    type: String,
  })
  bankName: string;

  @ApiProperty({
    type: String,
  })
  accountNumber: string;

  @ApiProperty({
    type: String,
  })
  accountName: string;
}

export class VirtualAccountSettlementAccountDto {
  @ApiProperty({
    type: String,
    required: false,
  })
  walletId?: string;

  @ApiProperty({
    type: () => VirtualAccountExternalBankDetailDto,
    required: false,
  })
  externalAccount?: VirtualAccountExternalBankDetailDto;
}

export class VirtualAccountSettlementSettingDto {
  @ApiProperty({
    enum: Object.values(VIRTUAL_ACCOUNT_SETTLEMENT_FREQUENCY),
  })
  frequency: VIRTUAL_ACCOUNT_SETTLEMENT_FREQUENCY;

  @ApiProperty({
    type: Boolean,
  })
  shouldSettleInternally: boolean;

  @ApiProperty({
    type: () => VirtualAccountSettlementAccountDto,
    required: false,
  })
  account: VirtualAccountSettlementAccountDto;
}

export class CreateVirtualAccountProfileDto {
  @ApiProperty({
    type: String,
  })
  name: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  organizationId?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  userId?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  dynamicChargeProfileId?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  staticChargeProfileId?: string;

  @ApiProperty({
    type: () => VirtualAccountSettlementSettingDto,
    required: false,
  })
  settlementAccountSetting: VirtualAccountSettlementSettingDto;
}

export class UpdateVirtualAccountProfileDto {
  @ApiProperty({
    type: String,
  })
  virtualAccountProfileId: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  name?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  dynamicChargeProfileId?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  staticChargeProfileId?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  settlementAccountNumber?: string;
}

export class CreateOverdraftProfileDto {
  @ApiProperty({
    type: String,
  })
  name: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  description?: string;

  @ApiProperty({
    type: Number,
  })
  moratoriumPeriod: number;

  @ApiProperty({
    type: Number,
  })
  interestRate: number;

  @ApiProperty({
    type: Number,
  })
  negativeLimit: number;
}

export class CreateOverdraftProfileResponseDto {
  @ApiProperty({
    type: String,
  })
  overdraftProfileId: string;
}

export class UpdateOverdraftProfileDto {
  @ApiProperty({
    type: String,
  })
  overdraftProfileId: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  name?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  description?: string;

  @ApiProperty({
    type: Number,
    required: false,
  })
  moratoriumPeriod?: number;

  @ApiProperty({
    type: Number,
    required: false,
  })
  interestRate?: number;

  @ApiProperty({
    type: Number,
    required: false,
  })
  negativeLimit?: number;
}

export class UpdateOverdraftProfileResponseDto {
  @ApiProperty({
    type: String,
  })
  overdraftProfileId: string;
}

export class OverdraftProfileDto {
  @ApiProperty({ type: String, required: true })
  id: string;

  @ApiProperty({
    type: String,
  })
  name: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  description?: string;

  @ApiProperty({
    type: Number,
  })
  moratoriumPeriod: number;

  @ApiProperty({
    type: Number,
  })
  interestRate: number;

  @ApiProperty({
    type: Number,
  })
  negativeLimit: number;

  @ApiProperty({
    type: String,
    required: false,
  })
  overdraftPoolWalletId?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  interestRevenueWalletId?: string;

  @ApiProperty({
    type: Number,
  })
  overdraftPoolWalletBalance: number;

  @ApiProperty({
    type: Number,
  })
  overdraftInterestRevenueBalance: number;

  @ApiProperty({
    type: String,
    required: false
  })
  callbackUrl?: string;
}

export class AssignOverdraftProfileDto {
  @ApiProperty({
    type: String,
  })
  walletId: string;

  @ApiProperty({
    type: String,
  })
  profileId: string;
}

export class AssignOverdraftProfileResponseDto {}

export class UnAssignOverdraftProfileDto {
  @ApiProperty({
    type: String,
  })
  walletId: string;
}

export class UnAssignOverdraftProfileResponseDto {}

export class OverdraftMetricsResponseDto {
  @ApiProperty({
    type: Number,
  })
  totalOverdraftValue: number;

  @ApiProperty({
    type: Number,
  })
  totalOverdraftPaid: number;

  @ApiProperty({
    type: Number,
  })
  totalInterestAccrued: number;

  @ApiProperty({
    type: Number,
  })
  totalInterestEarned: number;
}

export class OverdraftWalletMetricsQueryDto {
  @ApiProperty({
    type: String,
  })
  profileId?: string;

  @ApiProperty({
    type: String,
    example: 'defaulting',
  })
  walletType: string;
}
export class OverdraftWalletMetricsResponseDto {
  @ApiProperty({
    type: Number,
  })
  totalOverdraftWallets: number;

  @ApiProperty({
    type: Number,
  })
  totalInterestAccrued: number;

  @ApiProperty({
    type: Number,
  })
  totalOverdraftBalance: number;
}

export class CreatePayrollChargeProfileDto {
  @ApiProperty({
    type: String,
  })
  name: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  description?: string;

  @ApiProperty({
    type: Number,
  })
  flatFee: number;

  @ApiProperty({
    type: Number,
  })
  chargePerEmployee: number;
}

export class CreatePayrollChargeProfileResponseDto {
  @ApiProperty({
    type: String,
  })
  id: string;
}

export class CreatePayrollProfileDto {
  @ApiProperty({ type: String })
  name: string;

  @ApiProperty({ required: false, type: String })
  description?: string;

  @ApiProperty({ required: false, type: String })
  appId?: string;

  @ApiProperty({ type: String })
  chargeProfileId: string;
}

export class CreatePayrollProfileResponse {
  @ApiProperty({ type: String })
  profileId: string;

  @ApiProperty({ type: String })
  apiKey: string;
}

export class AddAccountLienDto {
  @ApiProperty({ type: String })
  ledgerAccountNumber: string;

  @ApiProperty({ type: String })
  reference: string;

  @ApiProperty({ type: String })
  amount: number;

  @ApiProperty({ type: String, required: false })
  memo?: string;
}

export class AddAccountLienResponseDto {
  @ApiProperty({ type: String })
  lienId: string
}

export class RemoveAccountLienDto {
  @ApiProperty({ type: String })
  lienReference: string;

  @ApiProperty({ type: Number })
  amount: number;
}

export class RemoveAccountLienResponseDto {

}

export class AccountLienBalancesResponseDto {
  @ApiProperty({ type: Number })
  accountBalance: number;

  @ApiProperty({ type: Number })
  lienBalance: number;
}

export class CreateWalletProfileDto {
  @ApiProperty({ type: String })
  uniqueTag?: string;

  @ApiProperty({ type: String })
  name: string;

  @ApiProperty({ type: String })
  description?: string;
}

export class WalletProfileDto {
  @ApiProperty({ type: String })
  id: string;

  @ApiProperty({ type: String })
  tag?: string;

  @ApiProperty({ type: String })
  name: string;

  @ApiProperty({ type: String })
  description?: string;
}

export class UpdateWalletProfileDto {
  @ApiProperty({ type: String })
  profileId: string;

  @ApiProperty({ type: String, required: false })
  name?: string;

  @ApiProperty({ type: String, required: false })
  description?: string;

  @ApiProperty({ type: String, required: false })
  kycId?: string;
}

export class AddWalletToProfileDto {
  @ApiProperty({ type: String, required: false })
  uniqueTag?: string;

  @ApiProperty({ type: String, required: false })
  profileId?: string;

  @ApiProperty({ type: String })
  walletId: string;
}

export class AddWalletToProfileResponseDto {
  @ApiProperty({ type: String })
  message: string;
}

export class RemoveWalletFromProfileDto {
  @ApiProperty({ type: String, required: false })
  uniqueTag?: string;

  @ApiProperty({ type: String, required: false })
  profileId?: string;

  @ApiProperty({ type: String })
  walletId: string;
}

export class RemoveWalletFromProfileResponseDto {
  @ApiProperty({ type: String })
  message: string;
}

export class WalletHasDefaultProfileResponseDto {
  @ApiProperty({ type: String })
  addedToDefaultProfile: boolean;

  @ApiProperty({ type: String, required: false })
  profileId?: string;

  @ApiProperty({ type: String, required: false })
  profileName?: string;

  @ApiProperty({ type: String, required: false })
  profileTag?: string;
}

export class WalletHasDefaultProfileDto {
  @ApiProperty({ type: String })
  walletId: string;
}

export class CreateGenericKycDto {
  @ApiProperty({ enum: Object.values(WALLET_KYC_TIER_LEVELS) })
  tier: WALLET_KYC_TIER_LEVELS;
}

export class ApproveKycDto {
  @ApiProperty({ type: String })
  kycId: string;
}