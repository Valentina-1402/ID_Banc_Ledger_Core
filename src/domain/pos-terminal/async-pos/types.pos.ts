import { POS_PAYMENT_CHANNEL } from "src/core/types/enums/pos.enums";

export type ResolvedChargeNFCPayload = {
    amount: number;
    organizationId: string;
    profileId: string;
    terminalAccountNumber: string;
    terminalWalletId: string;
    outflowAccountNumber: string;
    outflowWalletId: string;
    outflowWalletOwnerId: string;
    terminalId: string;
    currentSettlementGroupId: string;
    transactionVerified: boolean;
    cardPan: string;
    serviceCharge: {
      serviceChargeName: string;
      shouldChargeOrganization?: boolean;
    };
    paymentProcessorName: string;
    clientPayload: any;
    metaData?: any;
      discount?: {
        discountValue: number;
        totalAmount: number;
        memo?: string;
      };
  };
  
  export type ResolvedCardlessWithdrawalPayload = {
    amount: number;
    organizationId: string;
    profileId: string;
    terminalAccountNumber: string;
    terminalWalletId: string;
    outflowAccountNumber: string;
    outflowWalletId: string;
    outflowWalletOwnerId: string;
    terminalId: string;
    currentSettlementGroupId: string;
    transactionVerified: boolean;  
    paymentProcessorName: string;
    clientPayload: any;
  };

  export type ResolvedPayedChargeNFCPayload = {
    amount: number;
    chargeAmount: number;
    organizationId: string;
    profileId: string;
    outflowAccountNumber: string;
    outflowWalletId: string;
    outflowWalletOwnerId: string;
    terminalId: string;
    terminalSerialNumber: string;
    cardPan: string;
    clientPayload: any;
    metaData?: any;
      discount?: {
        discountValue: number;
        totalAmount: number;
        memo?: string;
    };
    
    customerName: string;
    channel?: 'qrcode' | 'nfcard';
    organizationName: string;
    cardId: string;
    outflowWalletNubanAccount: string;
    outflowWalletAccountName: string;
    outflowOrganizationId: string;
    settlementAccountWalletId: string;
    discountInPercent?: number;
    memo?: string
  };

  export type ResolvedIposChargeNFCPayload = {
    amount: number;
    organizationId: string;
    organizationName: string;
    // profileId: string;
    terminalAccountNumber: string;
    terminalWalletId: string;
    terminalSerialNumber: string;
    outflowAccountNumber: string;
    outflowWalletId: string;
    outflowWalletOwnerId: string;
    terminalId: string;
    currentSettlementGroupId: string;
    // transactionVerified: boolean;
    cardPan: string;
    cardReference: string;
    // serviceCharge: {
    //   serviceChargeName: string;
    //   shouldChargeOrganization?: boolean;
    // };
    // paymentProcessorName: string;
    clientPayload: any;
    metaData?: any;
      discount?: {
        discountValue: number;
        totalAmount: number;
        memo?: string;
      };

    discountInPercent?: number;

    customerName: string;
    posProfileId: string;
    serviceChargeRevenueWalletAccountNumber: string;
    serviceChargeDebitAccountNumber: string;
    chargeAmount: number;
    channel: POS_PAYMENT_CHANNEL;
    outflowWalletNubanAccount: string;
    outflowWalletAccountName: string;
  };