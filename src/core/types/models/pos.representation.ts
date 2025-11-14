import { POS_PAYMENT_CHANNEL } from '../enums/pos.enums';

export type ChargeProfileChannel = {
  name: POS_PAYMENT_CHANNEL;
  flatFee?: number;
  percentFee?: {
    percent: number;
    minimum: number;
    maximum: number;
  };
};

export type ChargeProfileChannels = Record<string, ChargeProfileChannel>;
