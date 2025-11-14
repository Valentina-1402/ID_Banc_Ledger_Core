export type ReadycashCreateWalletRequest = {
  account: {
    alias?: string;
    currencyCode: string;
  };
  address?: string;
  addressCity?: string;
  addressState?: string;
  bvn?: string;
  dateOfBirth?: string;
  email?: string;
  firstName: string;
  gender?: 'M' | 'F';
  lastName: string;
  phone: string;
  profileImage?: string;
};

export type ReadycashCreateWalletResponse = {
  accountNumber: string;
  activatedOn: number | null;
  active: boolean;
  alias: string | null;
  authToken: number | null;
  createdOn: number;
  currency: string;
  owner: {
    productName: string;
  };
};

export type ReadycashCreateSubwalletRequest = {
  alias?: string;
  currencyCode: string;
};

export type ReadycashCreateSubWalletResponse = ReadycashCreateWalletResponse;

export type ReadycashChargeWalletRequest = {
  amount: number;
  fromAccountNumber: string;
  memo: string;
  transactionRef: string;
};

export type ReadycashChargeWalletResponse = {
  bvn: string;
  code: string;
  desc: string;
  extra: string;
  pin: string;
  retRef: string;
  stan: string;
  transdatetime: string;
  voucher: string;
};

export type ReadycashFundWalletRequest = {
  amount: number;
  memo: string;
  toAccountNumber: string;
  transactionRef: string;
};

export type ReadycashFundWalletResponse = {
  bvn: string;
  code: string;
  desc: string;
  extra: string;
  pin: string;
  retRef: string;
  stan: string;
  transdatetime: string;
  voucher: string;
};

export type ReadycashTransactionWalletStatus = {
  amount: number;
  id: number;
  narration: null | string;
  ourRef: string;
  responseCode: string;
  responseDescription: string;
  stan: string;
  transmissionDate: number;
  yourRef: string;
};

export type ReadycashChargeWalletStatusResponse =
  ReadycashTransactionWalletStatus[];

export type ReadycashFundWalletStatusResponse =
  ReadycashTransactionWalletStatus[];

export type ReadycashActivateWalletRequest = {
  accountNumber: string;
  otp: string;
};

export type ReadycashGetBalanceResponse = {
  accountNumber: string;
  alias: string;
  asAt: number;
  availableBalance: number;
  ledgerBalance: number;
  unclearedEffects: number;
};

export type ReadycashGetBaseBalanceResponse = {
  income: string;
  main: string;
};

export type ReadycashActivateWalletResponse = {
  accountNumber: string;
  activatedOn: number | null;
  active: boolean;
  alias: string | null;
  authToken: number | null;
  createdOn: number;
  currency: string;
  owner: {
    productName: string;
  };
};

export type ReadycashGetAccountNameRequest = {
  accountNumber: string;
  bankCode: string;
};

export type ReadycashGetAccountNameResponse = {
  bvn: string | null;
  code: string;
  desc: string;
  extra: string | null;
  pin: string | null;
  retRef: string | null;
  stan: string | null;
  transdatetime: number | null;
  voucher: string | null;
};

export type ReadycashWalletTransactionHistoryResponse = {
  data: Array<Record<string, unknown>>;
  page: number;
  success: boolean;
  total: number;
};

export type ReadycashLinkCardToWalletRequest = {
  hash: string;
  lastFour: string;
  requestReference: string;
};

export type ReadycashLinkCardToWalletResponse = {
  bvn: string | null;
  code: string;
  desc: string;
  extra: string | null;
  pin: string | null;
  retRef: string | null;
  stan: string | null;
  transdatetime: number | null;
  voucher: string | null;
};

export type ReadycashTransactionCallbackPayload = {
  accountNumber: string;
  amount: number;
  channel: '1' | '2' | '3';
  maskedPan: string;
  narration: null | string;
  reference: null | string;
  terminalId: null | string;
  transactionState: 'FINAL' | 'TRANSIENT';
  transactionType: '00' | '01' | '40' | '50' | '90';
  transmissionDate: number;
};

export type ReadycashTransactionCallbackResponse = {
  accountNumber: string;
  additionalFee?: string;
  availableBalance?: string;
  hash?: string;
  ledgerBalance?: string;
  responseCode: string;
};

export type ReadycashListBanksResponse = {
  category: string;
  cbn: null | string;
  code: string;
  name: string;
}[];

export type ReadycashBankTransferRequest = {
  amount: number;
  bankName?: string;
  destinationBankCode: string;
  fromAccountNumber: string;
  memo: string;
  toAccountName: string;
  toAccountNumber: string;
  reference: string;
};

export type ReadycashBankTransferResponse = {
  availableBalance: string;
  bvn: string;
  code: string;
  desc: string;
  extendedMsg: string;
  extra: string;
  ledgerBalance: string;
  narration: string;
  retref: string;
  stan: string;
  statement: string;
  status: string;
  transDatetime: string;
  voucher: string;
};

export type ReadycashFundsTransferRequest = {
  amount: number;
  fromAccountNumber: string;
  memo: string;
  toAccountNumber: string;
  transactionRef: string;
};

export type ReadycashFundsTransferResponse = {
  bvn: string | null;
  code: string;
  desc: string;
  extra: string;
  pin: string;
  retRef: string;
  stan: string;
  transdatetime: string;
  voucher: string;
};

export type ReadycashLegacyTransactionCallbackPayload = {
  amt: string;
  channel: 'mobile' | 'pos' | 'bank' | 'web';
  custid: string;
  date: string;
  extra: string;
  mac: string;
  mac_256: string;
  merchId: string;
  ref: string;
  tranid: string;
};

export type ReadycashTransactionStatusCheckResponse = {
  amount: number;
  id: number;
  narration: string;
  ourRef: string;
  responseCode: string;
  responseDescription: string;
  stan: string;
  transmissionDate: number;
  yourRef: string;
};

export type ReadycashDeactivateWalletRequest = {
  accountNumber: string;
};

export type ReadycashDeactivateWalletResponse = {
  accountNumber: string;
};

export type ReadycashDeactivateAccountResponse = {
  accountHolder: {
    active: boolean;
    address1: null;
    birthDate: null;
    bvn: null;
    city: null;
    country: null;
    email: string;
    endDate: number;
    expiryDate: null;
    firstName: string;
    gender: null;
    honorific: null;
    kycLevel: number;
    lastName: string;
    middleName: null;
    name: string;
    phone: string;
    realId: string;
    startDate: number;
    state: null;
    verified: boolean;
    zip: null;
  };
  accountNumber: string;
  activatedOn: string;
  active: boolean;
  alias: string;
  authToken: string;
  createdOn: string;
  currency: string;
  dateOfBirth: null;
  firstName: string;
  lastName: string;
  otherName: null;
  phoneNumber: string;
};

export type ReadycashInflowWalletRequest = {
  accountNumber: string;
  amount: number;
  memo?: string;
  reference?: string;
};

export type ReadycashInflowWalletResponse = {
  code: string;
  baseAccountDetail?: {
    balance: number;
    accountNumber: string;
    accountName: string;
    bankName: string;
    bankCode: string;
  };
};

export type ReadycashGetVirtualAccountResponse = {
  virtualAccounts: {
    providerAccountNumber: string;
    provider: string;
    providerBankName?: string;
    providerBankCode?: string;
    providerAccountName?: string;
    createdAt: string;
  }[];
};
