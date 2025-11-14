export type PalmPayResponse<T> = {
    data: T;
    respMsg: string;
    respCode: string;
}

export type PalmpayCommonPayload = {
    requestTime: number;
    version: string;
    nonceStr: string;
  }

export type QueryBankAccountRequest = {
    bankCode: string;
    bankAccount: string;
  } & PalmpayCommonPayload;

  export type QueryBankAccountResponseData = {
    Status: string;
    accountName: string;
}
export type QueryBankAccountResponse = PalmPayResponse<QueryBankAccountResponseData>

export type InitiateExternalBankTransferRequest = {
    orderId: string;
    token: string;
    payeeName: string;
    payeeBankCode: string;
    payeeBankAccNo: string;
    payeePhoneNo: string;
    amount: number;
    currency: string;
    notifyUrl: string;
    remark: string;
  } & PalmpayCommonPayload

export type InitialExternalTransferResponseData = {
  amount: number;
  orderNo: string;
  orderId: string;
  fee: {
    fee: number;
  },
  status: number;
  orderStatus: number;
  sessionId: string;
  message: string;
}
export type InitialExternalTransferResponse = PalmPayResponse<InitialExternalTransferResponseData>

export type QueryTransactionStatusRequest = {
  orderId: string;
  orderNumber: string;
} & PalmpayCommonPayload

export type QueryTransactionStatusResponseData = {
  amount: number;
  orderNo: string;
  orderId: string;
  orderStatus: number;
  sessionId: string;
  message: string;
  createTime: number;
  completedTime: number;
}
export type QueryTransactionStatusResponse = PalmPayResponse<QueryTransactionStatusResponseData>

export type PalpayCallbackPayload = {
  orderId: string;
  orderNo: number;
  appId: string;
  amount: number;
  orderStatus: string;
  sessionId: string;
  completeTime: string;
  sign: string;
}
