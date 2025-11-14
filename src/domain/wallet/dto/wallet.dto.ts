/* eslint-disable @typescript-eslint/no-explicit-any */
import { ApiProperty } from '@nestjs/swagger';
import { JournalType, WalletProvider } from 'src/core/types/enums';
import { ServiceChargeDto } from './common.dto';
import { IsOptional, IsString } from 'class-validator';

export class CreateWalletPayload {
  @ApiProperty({
    type: 'string',
  })
  organizationId!: string;

  @ApiProperty({
    type: 'string',
  })
  ownerId!: string;

  @ApiProperty({
    type: 'string',
  })
  accountName!: string;

  @ApiProperty({
    type: 'string',
  })
  currency!: string;
}

export class WalletResponse {
  @ApiProperty({
    type: 'string',
  })
  accountNumber: string;

  @ApiProperty({
    type: 'string',
  })
  ledgerAccountNumber: string;

  @ApiProperty({
    type: 'string',
  })
  balance: string;

  @ApiProperty({
    type: 'string',
  })
  walletId: string;

  @ApiProperty({
    type: 'string',
  })
  createdAt: string;
}

export class WalletList {
  @ApiProperty({
    type: () => WalletResponse,
    isArray: true,
  })
  wallets: WalletResponse[];
}

export class CreateWalletResponse {
  @ApiProperty({
    type: 'string',
  })
  accountNumber: string;

  @ApiProperty({
    type: 'string',
  })
  ledgerAccountNumber: string;

  @ApiProperty({
    type: 'string',
  })
  walletId: string;
}

export class AssignPoolWalletPayload {
  @ApiProperty({
    type: 'string',
  })
  accountNumber: string;

  @ApiProperty({
    type: 'string',
  })
  organizationId: string;

  @ApiProperty({
    type: 'string',
  })
  poolWalletName: string;

  @ApiProperty({
    type: 'string',
    required: false,
  })
  description?: string;
}

export class WalletTransactionList {
  walletTransactions: {
    amount: number;
    type: JournalType;
    memo?: string;
  }[];
}

export class WalletProviderResponse {
  providerAccountNumber: string;
  provider: WalletProvider;
  createdAt: string;
}

export class WalletProviderList {
  providers: WalletProviderResponse[];
}

export class FundAccountPayload {
  @ApiProperty({
    type: 'string',
  })
  accountNumber!: string;

  @ApiProperty({
    type: Number,
  })
  amount!: number;
}

export class FundTransferPayload {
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

export class SetAccountLimitPayload {
  @ApiProperty({
    type: 'string',
  })
  accountNumber!: string;

  @ApiProperty({
    type: Number,
  })
  limitAmount!: number;
}

export class UpdateWalletPayload {
  @ApiProperty({
    type: 'string',
  })
  walletId!: string;

  @ApiProperty({
    type: 'string',
    required: false,
  })
  accountName?: string;

  @ApiProperty({
    type: 'string',
    required: false,
  })
  currency?: string;
}

export class AccountStatementDto {
  @ApiProperty({
    type: 'string',
  })
  date: string;

  @ApiProperty({
    type: 'string',
  })
  debit: string;

  @ApiProperty({
    type: 'string',
  })
  credit: string;

  @ApiProperty({
    type: 'string',
  })
  reference: string;

  @ApiProperty({
    type: 'string',
  })
  balance: string;
}

export class ListAccountStatementDto {
  @ApiProperty({
    type: () => AccountStatementDto,
    isArray: true,
  })
  statements: AccountStatementDto[];
}

export class TransactionByWalletDto {
  @ApiProperty({
    type: 'string',
  })
  id: string;

  @ApiProperty({
    type: 'string',
  })
  date: string;

  @ApiProperty({
    type: 'string',
  })
  accountNumber: string;

  @ApiProperty({
    type: 'string',
  })
  internalAccountId: string;

  @ApiProperty({
    type: 'string',
  })
  accountName: string;

  @ApiProperty({
    type: Number,
  })
  amount: number;

  @ApiProperty({
    type: 'string',
  })
  type: string;

  @ApiProperty({
    type: 'string',
  })
  status: string;

  @ApiProperty({
    required: false,
  })
  metaData?: any;

  @ApiProperty({
    type: 'string',
    required: false,
  })
  reversedTxId?: string;

  @ApiProperty({
    required: false,
  })
  externalAccountDetail?: any;

  @ApiProperty({
    type: 'string',
    required: false,
  })
  memo?: string;
}

export class UserBalancesDto {
  @ApiProperty({
    type: Number,
  })
  ledgerBalance: number;

  @ApiProperty({
    type: Number,
  })
  supabaseBalance: number;
}

export class TransactionLimitResponse {
  @ApiProperty({ type: String})
  interval: string;

  @ApiProperty({ type: Number})
  amount: number;

  @ApiProperty({ type: String})
  dateIssued: string;
}

export class UpdateWalletTransactionDto {
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: 'string',
    required: false,
  })
  category?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    type: 'string',
    required: false,
  })
  comment?: string;

  @ApiProperty({ type: 'string', format: 'binary', required: false })
  @IsOptional()
  file?: Express.Multer.File;
}