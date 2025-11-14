export type SterlingOneSandBoxResponseDto<T> = {
  content: T;
  error: any;
  hasError: boolean;
  errorMessage: string;
  message: string;
  requestId: string;
  isSuccess: boolean;
  requestTime: string;
  responseTime: string;
  sessionID?: string;
};

export type IntrabankNameEnquiryRequest = {
  accountNumber: string;
  bankCode: string;
  accountType: number;
};

export type IntrabankNameEnquiryResponseData = {
  accountName: string;
  accountNumber: string;
  accountType: number;
  bankVerificationNumber: string;
  kycLevel: number;
  currency: '566';
  sessionId: string;
};

export type IntrabankNameEnquiryResponse =
  SterlingOneSandBoxResponseDto<IntrabankNameEnquiryResponseData>;

export type GetTokenResponseData = {
  bearerToken: string | null;
  expiryTime: string | null;
};

export type GetTokenResponse =
  SterlingOneSandBoxResponseDto<GetTokenResponseData>;

export type IntrabankSingleCallDebitRequest = {
  principalDebitAccount: string;
  principalCreditAccount: string; // 'NGN1250100062001';
  principalAmount: number;
  feeAmount: number;
  vatDebitAccount: string;
  vatCreditAccount: string;
  vatAmount: number;
  debitCurrency: string; // 'NGN';
  creditCurrency: string; // 'NGN';
  transactionDebitType: number;
  channelID: number;
  transactionNarration: string;
  transactionReference: string;
  transactionFeeCode: number;
  ftCommissionTypes: string;
  branchCode: string; // 'NG0020006';
};

export type IntrabankSingleCallDebitResponseData = {
  principalFTResponse: string;
  vatFTResponse: any;
  feeFTResponse: any;
  uniqueTransactionReference: string;
};

export type IntrabankSingleCallDebitResponse =
  SterlingOneSandBoxResponseDto<IntrabankSingleCallDebitResponseData>;

export type IntrabankTransactionRequeryRequest = {
  transactionReference: string;
};

export type IntrabankTransactionRequeryResponseData = {
  transactionReference: string;
  transactionStatus: string; // 'PROCESSED';
  transactionStatusVat: any;
  branchCode: string;
  principalResponse: string;
  feeResponse: any;
  uniqueTransactionReference: string;
  vatResponse: any;
};

export type IntrabankTransactionRequeryResponse =
  SterlingOneSandBoxResponseDto<IntrabankTransactionRequeryResponseData>;

export type NipsNameEnquiryRequest = {
  sessionID: string;
  destinationInstitutionCode: string;
  channelCode: number;
  accountNumber: string;
};

export type NipsNameEnquiryResponseData = {
  sessionID: string;
  destinationInstitutionCode: string;
  channelCode: number;
  accountNumber: string;
  accountName: string;
  bankVerificationNumber: string;
  kycLevel: string;
  responseCode: string;
};

export type NipsNameEnquiryResponse =
  SterlingOneSandBoxResponseDto<NipsNameEnquiryResponseData>;

export type NipsTransferValidationRequest = {
  sessionID: string;
};

export type NipsTransferValidationRequest2 = {
  SessionID: string;
  AccountNumber?: string;
};

export type NipsTransferValidationResponseData = {
  status: string;
};

export type NipsTransferValidationResponseData2 = {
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

export type NipsTransferValidationResponse =
  SterlingOneSandBoxResponseDto<NipsTransferValidationResponseData>;

export type NipsTransferValidationResponse2 = SterlingOneSandBoxResponseDto<
  NipsTransferValidationResponseData2[]
>;

export type NipsTransferRequest = {
  nameEnquirySessionID: string;
  transactionCode: string;
  channelCode: number;
  paymentReference: string;
  amount: number;
  creditAccountName: string;
  creditAccountNumber: string;
  originatorName: string;
  branchCode: string;
  customerID: string;
  currencyCode: string; // NGN
  ledgerCode: string;
  subAccountCode: string;
  nameEnquiryResponse: string;
  debitAccountNumber: string;
  beneficiaryBankCode: string;
  originatorBVN: string;
  beneficiaryBVN: string;
  beneficiaryKYCLevel: string;
  originatorKYCLevel: string;
  transactionLocation: string;
  appId: number;
  priorityLevel: number;
  isWalletTransaction: boolean;
};

export type NipsTransferResponse = SterlingOneSandBoxResponseDto<any>;

export type SignInRequest = {
  email: string;
  password: string;
};

export type SignInResponseData = {
  accessToken: string;
  refreshToken: string;
};

export type SignInResponse = SterlingOneSandBoxResponseDto<SignInResponseData>;

export type ListSterlingStatementRequest = {
  account: string;
  from: string; // e.g 03/01/2023
  to: string; // e.g 06/01/2023
  code: string;
};

export type SterlingTransactionItem = {
  accountNumber: string;
  amount: number;
  currency: string;
  channel: string | null;
  debitOrCredit: string;
  narration: string;
  referenceId: string;
  transactionTime: string;
  transactionType: string | null;
  valueDate: string;
  balanceAfter: string | null;
};

export type ListSterlingStatementResponseData = {
  status: any;
  statusCode: string;
  transactions: SterlingTransactionItem[];
  meta: {
    accountName: string | null;
    firstName: string | null;
    lastname: string | null;
    middleName: string | null;
    email: string;
    phone: string;
    address: string;
  };
};

export type ListSterlingStatementResponse =
  SterlingOneSandBoxResponseDto<ListSterlingStatementResponseData>;
