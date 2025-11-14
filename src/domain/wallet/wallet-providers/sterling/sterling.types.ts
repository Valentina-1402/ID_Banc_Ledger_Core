import { ApiProperty } from '@nestjs/swagger';

export type SterlingInflowPayload = {
  SessionID: string;
  NameEnquiryRef: string;
  DestinationInstitutionCode: string;
  ChannelCode: string;
  BeneficiaryAccountName: string;
  BeneficiaryAccountNumber: string;
  BeneficiaryBankVerificationNumber: string;
  BeneficiaryKYCLevel: string;
  OriginatorAccountName: string;
  OriginatorAccountNumber: string;
  OriginatorBankVerificationNumber: string;
  OriginatorKYCLevel: string;
  TransactionLocation: string;
  Narration: string;
  PaymentReference: string;
  Amount: string;
  api_key: string;
  internalMetaData?: any;
};

export type SterlingInflowResponse = {
  SessionID: string;
  NameEnquiryRef: string;
  DestinationInstitutionCode: string;
  ChannelCode: string;
  BeneficiaryAccountName: string;
  BeneficiaryAccountNumber: string;
  BeneficiaryKYCLevel: string;
  BeneficiaryBankVerificationNumber: string;
  OriginatorAccountName: string;
  OriginatorAccountNumber: string;
  OriginatorBankVerificationNumber: string;
  OriginatorKYCLevel: string;
  TransactionLocation: string;
  Narration: string;
  PaymentReference: string;
  Amount: string;
  ResponseCode: string;
};

export type SterlingTransactionItemDto = {
  accountNumber: string;
  responseCode: string;
  amount: string;
  sourceCustomerName: string;
  sourceCustomerAccountNumber: string;
  dateposted: string;
  senderBank: string;
  paymentRef: string;
  requery: string;
  ftReference: string;
  sessionID: string;
  remark: string;
};

export type SterlingFetchTransactionPayload = {
  SessionID: string;
};

export type SterlingListTransactionsPayload = {
  AccountNumber?: string;
  SessionID?: string;
  StartDate?: string;
  pageNumber: string;
};

export type SterlingTransactionListResponseDto = {
  content: SterlingTransactionItemDto[];
  error: any;
  hasError: boolean;
  errorMessage: string;
  message: string;
  requestId: string;
  isSuccess: boolean;
  requestTime: string;
  responseTime: string;
};

export class AccountNameResolutionDto {
  @ApiProperty()
  SessionID: string;

  @ApiProperty()
  DestinationInstitutionCode: string;

  @ApiProperty()
  ChannelCode: string;

  @ApiProperty()
  AccountNumber: string;

  @ApiProperty()
  api_key: string;
}

export class AccountNameResolutionResponseDto {
  @ApiProperty()
  SessionID: string;

  @ApiProperty()
  DestinationInstitutionCode: string;

  @ApiProperty()
  ChannelCode: string;

  @ApiProperty()
  AccountNumber: string;

  @ApiProperty()
  AccountName: string;

  @ApiProperty()
  BankVerificationNumber: string;

  @ApiProperty()
  KYCLevel: string;

  @ApiProperty()
  ResponseCode: string;
}

export class GenerateDynamicVirtualAccountDto {
  @ApiProperty({
    required: false,
  })
  appId?: string;

  @ApiProperty({
    required: true,
  })
  virtualAccountProfileId: string;

  @ApiProperty({
    required: true,
    type: Number,
  })
  amount: number;

  @ApiProperty({
    required: false,
    type: String,
  })
  settlementAccount?: string;

  @ApiProperty({
    required: false,
    type: String,
  })
  callbackUrl?: string;
}

export class GenerateDynamicVirtualAccountResponseDto {
  @ApiProperty({
    required: true,
  })
  accountNumber: string;

  @ApiProperty({
    required: true,
    type: Number,
  })
  expirationTime: number;
}

export class GenerateStaticVirtualAccountDto {
  @ApiProperty({
    required: false,
  })
  appId?: string;

  @ApiProperty({
    required: true,
    type: String,
  })
  accountName?: string;

  @ApiProperty({
    required: false,
    type: String,
  })
  settlementAccount?: string;

  @ApiProperty({
    required: true,
  })
  virtualAccountProfileId: string;

  @ApiProperty({
    required: false,
    type: String,
  })
  callbackUrl?: string;
}

export class GenerateStaticVirtualAccountResponseDto {
  @ApiProperty({
    required: true,
  })
  accountNumber: string;
}

export class BlockStaticVirtualAccountDto {
  @ApiProperty({
    required: true,
  })
  accountNumber: string;
}

export class DestroyDynamicVirtualAccountDto {
  @ApiProperty({
    required: true,
  })
  accountNumber: string;
}
