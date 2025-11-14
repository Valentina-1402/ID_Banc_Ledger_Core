import { ApiProperty } from '@nestjs/swagger';
import { JournalType, TransactionStatus } from 'src/core/types/enums';

export class CreateWalletDto {
  @ApiProperty({ required: true, type: String })
  ownerId: string;

  @ApiProperty({ required: true, type: String })
  accountName: string;

  @ApiProperty({ required: true, type: String })
  currency: string;

  @ApiProperty({ required: true, type: String })
  organizationId: string;

  @ApiProperty({ required: true, type: String })
  organizationOwnerId: string;

  @ApiProperty({ required: true, type: Object })
  kyc: {
    bvn?: string;
    nin?: string;
    firstName: string;
    lastName: string;
  };
}

export class CreateWalletResponseDto {
  @ApiProperty({ required: true, type: String })
  accountNumber: string;

  @ApiProperty({ required: true, type: String })
  ledgerAccountNumber: string;

  @ApiProperty({ required: true, type: String })
  walletId: string;

  @ApiProperty({ required: true })
  provider: any;
}

export class GetAccountPairsResponseDto {
  @ApiProperty({ required: true, type: String })
  A1: string;
  @ApiProperty({ required: true, type: String })
  A2: string;
  @ApiProperty({ required: true, type: String })
  A3: string;
  @ApiProperty({ required: true, type: String })
  A4: string;
  @ApiProperty({ required: true, type: String })
  A5: string;
}

export class LedgerTransactionItemDto {
  @ApiProperty({ required: true, type: String })
  accountNumber: string;

  @ApiProperty({ required: true, type: String })
  amount: number;

  @ApiProperty({ required: true, enum: JournalType })
  type: JournalType;

  @ApiProperty({ required: false, type: String })
  memo?: string;

  @ApiProperty({ required: false, type: String })
  ownerId?: string;

  @ApiProperty({ required: false, type: String })
  organizationId?: string;
}
export class CreateLedgerTransactionDto {
  @ApiProperty({
    required: true,
    type: () => LedgerTransactionItemDto,
    isArray: true,
  })
  entries: LedgerTransactionItemDto[];
}

export class LedgerTransactionEntryItem {
  @ApiProperty({ required: true, type: String })
  accountNumber: string;

  @ApiProperty({ required: true, type: Number })
  amount: number;

  @ApiProperty({ required: true, enum: JournalType })
  type: JournalType;

  @ApiProperty({ required: true, type: Number })
  balance: number;
}

export class CreateTransactionResponseDto {
  @ApiProperty({
    required: true,
    type: () => LedgerTransactionEntryItem,
    isArray: true,
  })
  entries: LedgerTransactionEntryItem[];

  @ApiProperty({ required: true, enum: TransactionStatus })
  status: TransactionStatus;

  @ApiProperty({ required: true, type: String })
  transactionId: string;
}

export class RecordInflowDto {
  @ApiProperty({ required: true, type: String })
  providerAccountNumber: string;

  @ApiProperty({ required: true, type: Number })
  amount: number;

  @ApiProperty({ required: false, type: String })
  memo?: string;

  @ApiProperty({ required: true })
  payload: any;

  @ApiProperty({ required: true, type: String })
  cafeoneTransactionId: string;
}

export class WaasAppAggregateWalletBalanceQueryDto {
  @ApiProperty({ type: String, required: false })
  organizationId?: string;

  @ApiProperty({ type: String, required: false })
  ownerId?: string;
}

export class WaasAppAggregateWalletBalanceQueryResponseDto {
  @ApiProperty({ type: Number, required: true })
  balance: number;
}

export class CheckWalletCreditLimitDto {
  @ApiProperty({ required: true, type: String })
  accountNumber: string;

  @ApiProperty({ required: false, type: Number })
  txAmount?: number;
}

export class CheckWalletDebitLimitDto {
  @ApiProperty({ required: true, type: String })
  walletId: string;

  @ApiProperty({ required: true, type: Number })
  txAmount: number;
}
