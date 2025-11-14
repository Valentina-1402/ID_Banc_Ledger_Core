import { ApiProperty } from '@nestjs/swagger';
import { SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE } from 'src/core/types/enums/schoolablepay.app.enum';
import { TransactionLimitResponse } from 'src/domain/wallet/dto/wallet.dto';

export class BeneficiaryExternalBankDetail {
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
  accountName: string;

  @ApiProperty({
    type: String,
  })
  accountNumber: string;
}

export class BeneficiaryInternalAccountDetail {
  @ApiProperty({
    type: String,
  })
  walletId: string;

  @ApiProperty({
    type: String,
  })
  internalAccountNumber: string;
}

export class BeneficiaryAccountDetails {
  @ApiProperty({
    type: BeneficiaryExternalBankDetail,
    required: false,
  })
  externalBank?: BeneficiaryExternalBankDetail;

  @ApiProperty({
    type: BeneficiaryInternalAccountDetail,
    required: false,
  })
  internalWallet?: BeneficiaryInternalAccountDetail;
}

export class PaymentBeneficiaryDto {
  @ApiProperty({
    type: String,
  })
  id: string;

  @ApiProperty({
    type: String,
  })
  organizationId: string;

  @ApiProperty({
    type: String,
  })
  beneficiaryAlias: string;

  @ApiProperty({
    type: BeneficiaryAccountDetails,
  })
  accountDetails: BeneficiaryAccountDetails;
}

export class SchoolablePayBusinessWalletDetailsDto {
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

  @ApiProperty({
    type: TransactionLimitResponse,
    required: false,
  })
  walletLimit?: TransactionLimitResponse;

  @ApiProperty({
    type: String,
  })
  status: string;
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
  organizationId: string;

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

  @ApiProperty({
    type: String,
    required: false,
  })
  employeeId?: string;
}

export class CreateBusinessWalletResponseDto {
  @ApiProperty({
    type: String,
  })
  accountNumber: string;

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
}

export class ChangeFundsTransferRoleDto {
  @ApiProperty({
    type: String,
  })
  schoolId: string;

  @ApiProperty({
    enum: SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE,
  })
  fundsTransferRole: SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE;

  @ApiProperty({
    type: String,
    required: false,
  })
  employeeUserId?: string;
}

export class ApprovePendingTransferDto {
  @ApiProperty({
    type: String,
  })
  schoolId: string;

  @ApiProperty({
    type: String,
  })
  pendingTransferId: string;

  @ApiProperty({
    type: String,
  })
  transactionPin: string;
}

export class RejectPendingTransferDto {
  @ApiProperty({
    type: String,
  })
  schoolId: string;

  @ApiProperty({
    type: String,
  })
  pendingTransferId: string;

  @ApiProperty({
    type: String,
  })
  transactionPin: string;
}

export class CreateSchoolBusinessWalletDto {
  @ApiProperty({
    type: String,
  })
  accountName: string;
}
