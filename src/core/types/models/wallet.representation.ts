/* eslint-disable @typescript-eslint/no-explicit-any */
import { WalletProvider, WalletStatus } from '../enums';

export type LegderTransactionRepresentation = {
  id: string;
  amount: number;
  type: string;
  memo?: string;
  accountNumber?: string;
  createdAt: string;
};

export type WalletTransactionRepresentation = {
  id: string;
  amount: number;
  type: string;
  memo?: string;
  createdAt: string;
  paymentMethod: string;
  status: string;
  toAccount?: {
    id: string;
    name: string;
    accountNumber: string;
  };
  fromAccount?: {
    id: string;
    name: string;
    accountNumber: string;
  };
  customerName: string;
  clientRef?: string;
  chargeTxId?: string;
  organizationId?: string;
  shortTxRef?: string;
  reversedTxId?: string;
  txMetaData?: any;
  callbackMetaData?: any;
  sessionId?: string;
  attachmentUrl?: string;
  comment?: string;
  category?: string;
};

export interface IWalletProvider {
  providerAccountNumber: string;
  provider: WalletProvider;
  providerBankName?: string;
  providerBankCode?: string;
  providerAccountName?: string;
  createdAt: string;
}

export type PoolWalletType = {
  organizationId: string;
  accountNumber: string;
  poolWalletName: string;
  description?: string;
  createdAt: string;
};
export interface IWallet {
  accountNumber: string;
  accountName?: string;
  currency?: string;
  tag?: string;
  ledgerAccountNumber: string;
  balance: string;
  walletId: string;
  ownerId: string;
  customer?: {
    id: string;
    name: string;
    tier: string;
    organizationId: string;
  };
  createdAt: string;
  walletProviders: IWalletProvider[];
  status: WalletStatus;
  organizationId: string;
}

export type WalletEventLogSnapshot = {
  name: string;
  transactions: {
    internalAccountId: string;
    amount: number;
    narration: string;
    type: 'wallet_to_wallet' | 'wallet_to_bank' | 'bank_to_wallet';
    crdr: 'cr' | 'dr';
    balance: number;
    organizationId: string;
    recipientInfo: any;
    transactionId: string;
    metaInfo: any;
  }[];
  metaData?: any;
};

export type ActivitySummary = {
  balance: number;
  creditsVolume: number;
  debitsVolume: number;
  activities: {
    internalAccountId: string;
    activityName: string;
    description: string;
    type: string;
    eventId: string;
    activityDate: string;
    organizationId: string;
    crdr?: string;
    senderReceiverInfo?: any;
    transactionId?: string;
    amount?: number;
    balance?: number;
    metaInfo: any;
  }[];
};

export type KycNationalIdentity = {
  nin: string;
  idNmuber: string;
  expirationDate?: string;
}

export type KycDriverLicense = {
  imgUrl?: string;
  expirationDate?: string;
  idNumber?: string;
}

export type KycVoterCard = {
  imgUrl: string;
  expirationDate?: string;
}

export type KycInternationalPassport = {
  imgUrl?: string;
  passportNumber?: string;
  expirationDate?: string;
}

export type physicalAddress = {
  stateName: string;
  cityName: string;
  lgaName: string;
  streetName: string;
  rcNumber?: string;
  businessName?: string;
  businessType?: string;
  phoneNumber?: string;
}

export type BusinessInfo = {
  businessName: string;
  emailAddress: string;
  socialMediaHandles?: Record<string, any>[];
  registeredAddress?: string;
  businessAddress?: string;
  taxIdNumber: string;
  natureOfBusiness?: string;
  cacDocumentUrl?: string;
  memorandomAndArticlesOfAssociationUrls: string[];
  listOfDirectors: {
    fullName: string;
    bvn?: string;
    nin?: string;
    validIdUrl?: string;
  }[];
}
