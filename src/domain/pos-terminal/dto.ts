import { ApiProperty } from '@nestjs/swagger';
import { CardStatus } from 'src/core/types/enums/cards.enums';
import { POS_TRANSACTION_STATUS } from 'src/core/types/enums/pos.enums';
import {
  TransactionLimitInterval,
  TransactionLimitType,
} from 'src/core/types/enums/transaction-limit.enum';

export class CallbackDto {
  @ApiProperty({
    required: false,
  })
  rrn?: string;

  @ApiProperty()
  terminalId: string;

  @ApiProperty()
  cardPan: string;

  @ApiProperty()
  amount: number;

  @ApiProperty({
    required: false,
  })
  transactionRef?: string;

  @ApiProperty({
    required: false,
  })
  transactionDate?: string;

  @ApiProperty({
    required: false,
  })
  status?: string;
}

export class ExternalAccountDetail {
  @ApiProperty({
    type: String,
  })
  bankName: string;

  @ApiProperty({
    type: String,
  })
  bankCode: string;

  @ApiProperty({
    type: String,
  })
  accountNumber: string;

  @ApiProperty({
    type: String,
  })
  accountName: string;
}
export class SettlementAccountDetail {
  @ApiProperty({
    required: false,
    type: String,
  })
  walletId?: string;

  @ApiProperty({
    required: false,
    type: () => ExternalAccountDetail,
  })
  external?: ExternalAccountDetail;
}

export class SetUserPinDto {
  @ApiProperty()
  userId: string;

  @ApiProperty()
  pin: string;
}

export class SetUserPinByAccountNumberDto {
  @ApiProperty()
  nubanAccountNumber: string;

  @ApiProperty()
  pin: string;
}

export class ResetUserPinDto {
  @ApiProperty()
  userId: string;

  @ApiProperty()
  oldPin: string;

  @ApiProperty()
  newPin: string;
}

export class UpdatePosPinDto {
  @ApiProperty()
  terminalId: string;

  @ApiProperty()
  pin: string;
}

export class TransactionDataDto {
  @ApiProperty()
  transactionId: string;

  @ApiProperty()
  terminalId: string;
}

export class VerifyPosTransactionDto {
  @ApiProperty({
    type: TransactionDataDto,
  })
  transaction: TransactionDataDto;

  @ApiProperty()
  vendorId: string;
}

export class PosTxDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  amount: number;
}

export class VerifyPosTransactionResponse {
  @ApiProperty({
    type: Boolean,
  })
  success: boolean;

  @ApiProperty({
    type: () => PosTxDto,
    required: false,
  })
  transaction?: PosTxDto;

  @ApiProperty({
    type: String,
    required: false,
  })
  message?: string;
}

export class PosTransactionDto {
  @ApiProperty()
  id: string;

  @ApiProperty({
    enum: Object.values(POS_TRANSACTION_STATUS),
  })
  status: POS_TRANSACTION_STATUS;

  @ApiProperty()
  posTerminalId: string;

  @ApiProperty()
  walletId: string;

  @ApiProperty()
  amount: number;

  @ApiProperty({
    required: false,
  })
  externalRef?: string;

  @ApiProperty()
  cardPan: string;

  @ApiProperty()
  qrCode?: string;

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  walletTxRef?: string;
}

export class PosEndOfDaySummaryResponse {
  @ApiProperty()
  totalTransactions: number;

  @ApiProperty()
  failedTransactions: number;

  @ApiProperty()
  successfulTransactions: number;

  @ApiProperty()
  volumeOfFailedTransactions: number;

  @ApiProperty()
  volumeOfSuccessfulTransactions: number;

  @ApiProperty({
    isArray: true,
    type: () => PosTransactionDto,
  })
  transactions: PosTransactionDto[];
}

export class EODSummaryQueryDto {
  @ApiProperty({
    required: false,
    type: Number,
  })
  date?: number;
}

export class DebitCardDto {
  @ApiProperty()
  terminalId: string;

  @ApiProperty()
  amount: number;

  @ApiProperty()
  accountNumber: string;

  @ApiProperty()
  transactionPin: string;
}

export class ApproveSettlementGroupDto {
  @ApiProperty()
  settlementGroupId: string;

  @ApiProperty()
  approverId: string;
}

export class ApproveVendorSettlementGroupDto {
  @ApiProperty()
  settlementGroupId: string;

  @ApiProperty()
  approverId: string;

  @ApiProperty()
  vendorId: string;
}

export class CreateSettlementVendorDto {
  @ApiProperty()
  posProfileId: string;

  @ApiProperty()
  vendorName: string;

  @ApiProperty({
    type: () => SettlementAccountDetail,
  })
  settlementAccount: SettlementAccountDetail;

  @ApiProperty({
    required: false,
  })
  description?: string;
}

export class TransactionLimitDto {
  @ApiProperty({
    enum: Object.values(TransactionLimitInterval),
  })
  interval!: TransactionLimitInterval;

  @ApiProperty({
    enum: Object.values(TransactionLimitType),
  })
  type!: TransactionLimitType;

  @ApiProperty()
  amount: number;
}

export class CardBalanceReponseDto {
  @ApiProperty()
  balance: number;

  @ApiProperty({
    type: () => TransactionLimitDto,
    required: false,
  })
  transactionLimit?: TransactionLimitDto;
}

export class SettlementAggregate {
  @ApiProperty()
  count: number;

  @ApiProperty()
  amount: number;
}
export class SettlementGroupVenorDto {
  @ApiProperty()
  vendorName: string;

  @ApiProperty()
  vendorId: string;

  @ApiProperty()
  settlementGroupId: string;

  @ApiProperty({
    type: () => SettlementAggregate,
  })
  aggregate: SettlementAggregate;

  @ApiProperty()
  settlementStatus: string;
}
export class SettlementGroupVendorsDto {
  @ApiProperty({
    type: () => SettlementAggregate,
  })
  aggregate: SettlementAggregate;

  @ApiProperty({
    type: () => SettlementGroupVenorDto,
    isArray: true,
  })
  vendors: SettlementGroupVenorDto[];
}

export class PosTransactionDetailDto {
  @ApiProperty()
  amount: number;

  @ApiProperty()
  qrCode: string;

  @ApiProperty()
  cardPan: string;

  @ApiProperty()
  transactionRef: string;

  @ApiProperty()
  accountNumber: string;

  @ApiProperty()
  accountName: string;

  @ApiProperty()
  internalAccountNumber: string;
}

export class UserNfcCardDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  organizationId?: string;

  @ApiProperty()
  userId?: string;

  @ApiProperty()
  walletId?: string;

  @ApiProperty()
  pan: string;

  @ApiProperty()
  serialNumber: string;

  @ApiProperty()
  issuer: string;

  @ApiProperty()
  type: string;

  @ApiProperty({
    enum: CardStatus,
  })
  status: CardStatus;

  @ApiProperty()
  scheme: string;
}

export class GetUserNfcCardsByAccountResponseDto {
  @ApiProperty({
    type: () => UserNfcCardDto,
    isArray: true,
  })
  cards: UserNfcCardDto[];
}

export class CardWalletDto {
  @ApiProperty({ required: true, type: String })
  accountNumber: string;

  @ApiProperty({ required: false, type: String })
  nubanAccountNumber?: string;

  @ApiProperty({ required: true, type: String })
  walletId: string;

  @ApiProperty({ required: true, type: String })
  organizationId: string;

  @ApiProperty({ required: true, type: String })
  accountName?: string;

  @ApiProperty({ required: true, type: Number })
  balance: number;

  @ApiProperty({ required: true, type: String })
  ownerId: string;

  nubanBankName?: string;
}

export class GetUserCardResponse {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: String })
  cardPan: string;

  @ApiProperty({ required: true, type: String })
  cardStatus: string;

  @ApiProperty({ required: true, type: String })
  serialNumber?: string;

  @ApiProperty({ required: true, type: () => CardWalletDto })
  cardWallet: CardWalletDto;

  @ApiProperty({ required: false, type: String })
  dateIssued?: string;

  @ApiProperty({ required: false, type: String })
  interval?: string;
}

export class RecordPosReceiptPrintActivityDto {
  @ApiProperty({ required: true, type: String })
  timeOfPrint: string;

  @ApiProperty({ required: true, type: String })
  typeOfPrint: string;

  @ApiProperty({ required: true, type: String })
  posTerminalId: string;

  @ApiProperty({ required: true, type: String })
  posTransactionId: string;
}

export class RecordFailedPosTransactionDto {
  @ApiProperty({ required: true, type: String })
  terminalId: string;

  @ApiProperty({ required: false, type: String })
  accountNumber?: string;

  @ApiProperty({ required: false, type: String })
  cardPan?: string;

  @ApiProperty({ required: true, type: Number })
  amount: number;

  @ApiProperty({ required: false, type: String })
  memo?: string;

  @ApiProperty({ required: false, type: String })
  userId?: string;
}
