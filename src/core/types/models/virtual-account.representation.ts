import { VIRTUAL_ACCOUNT_SETTLEMENT_FREQUENCY } from '../enums/pos.enums';

export type VirtualAccountSettlementSetting = {
  frequency: VIRTUAL_ACCOUNT_SETTLEMENT_FREQUENCY;
  shouldSettleInternally: boolean;
  account: {
    walletId?: string;
    externalAccount?: {
      bankCode: string;
      bankName: string;
      accountNumber: string;
      accountName: string;
    };
  };
};
