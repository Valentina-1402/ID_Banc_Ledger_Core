import { ApiProperty } from '@nestjs/swagger';

type GruppTransactionType = 'WITHDRAWAL' | 'WALLET_TOP_UP' | 'TRANSFER' | 'P2P';

export type ValidateCredentialPayload = {
  password: string;
  identifier: string;
  hash: string;
};

type ResponseFormat<T> = {
  status: boolean;
  data: T;
};

export type ValidateCredentialResponse = ResponseFormat<any>;

export type GetBalanceResponse = ResponseFormat<{
  id: string;
  currency: string;
  balance: number;
  totalDebit: number;
  totalCredit: number;
  bookBalance: number;
  timeCreated: number;
  numberOfTransaction: number;
}>;

export class TransactionListQueryPayload {
  @ApiProperty({
    description: 'Start time',
    example: '2020-01-03',
    type: String,
    required: false,
  })
  startTime?: string; // format: 2020-01-03

  @ApiProperty({
    description: 'Start time',
    example: '2020-01-03',
    type: String,
    required: false,
  })
  endTime?: string; // format: 2020-01-03

  @ApiProperty({
    description: 'Page Number',
    example: 1,
    type: Number,
    required: false,
  })
  page?: number;

  @ApiProperty({
    description:
      "Transaction status: 'successful' | 'failed' | 'pending' | 'refunded'",
    example: 'successful',
    type: String,
    required: false,
  })
  status?: 'successful' | 'failed' | 'pending' | 'refunded';

  @ApiProperty({
    description:
      "transaction type. Possible values are: 'WITHDRAWAL' | 'WALLET_TOP_UP' | 'TRANSFER' | 'P2P'",
    example: 'TRANSFER',
    type: String,
    required: false,
  })
  transactionType?: GruppTransactionType;

  @ApiProperty({
    description: 'customer identifier',
    type: String,
    required: false,
  })
  customerIdentifier?: string;
}

class TransactionItemDto {
  @ApiProperty({})
  reference: string;

  @ApiProperty({
    type: Number,
  })
  amount: number;

  @ApiProperty({})
  serviceFee: string;

  @ApiProperty({})
  transactionType: string;
  user: string;

  @ApiProperty({})
  status: string;

  @ApiProperty({})
  customerBillerId: string;

  @ApiProperty({})
  timeCreated: string;
}

export class TransactionListResponseData {
  @ApiProperty({
    type: Number,
  })
  total: number;

  @ApiProperty({
    type: Number,
  })
  page: number;

  @ApiProperty({
    type: () => TransactionItemDto,
    isArray: true,
  })
  list: TransactionItemDto[];
}
export type TransactionListResponse =
  ResponseFormat<TransactionListResponseData>;

export type ValidateAccountNumberPayload = {
  bankCode: string;
  accountNumber: string;
};

export type ValidateAccountNumberResponseData = {
  bankCode: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  additionalInformation: any;
};
export type ValidateAccountNumberResponse =
  ResponseFormat<ValidateAccountNumberResponseData>;

export type ListBanksResponse = ResponseFormat<
  {
    name: string;
    code: string;
    url: string;
  }[]
>;

export type CreateTransactionPayload = {
  type: GruppTransactionType;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  uniqueIdentifier: string;
  remarks: string;
  bankName: string;
  amount: number;
};

export type CreateTransactionResponseData = {
  id: string;
  amount: number;
  customerBillerId: string;
  transactionReference: string;
  transactionStatus: string;
  transactionType: string;
  user: string;
  product: string;
  timeCreated: number;
};

export type CreateTransactionResponse =
  ResponseFormat<CreateTransactionResponseData>;

export type TransactionDetailResponseData = {
  Amount: string;
  'Amount Charged': string;
  'Service Fee': string;
  Status: string;
  Type: GruppTransactionType;
  'Transaction Date': string;
  Product: string;
  'Recipient Name': string;
};

export type TransactionDetailResponse =
  ResponseFormat<TransactionDetailResponseData>;
