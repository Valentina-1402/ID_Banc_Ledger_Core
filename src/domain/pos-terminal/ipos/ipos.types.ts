import { ApiProperty } from '@nestjs/swagger';
import {
  IPOS_CHARGE_PROFILE_TYPE,
  IPOS_SETTLEMENT_FREQUENCY,
  POS_PAYMENT_CHANNEL,
} from 'src/core/types/enums/pos.enums';

export class IposExternalAccountDetailDto {
  @ApiProperty({
    type: String,
  })
  bankName: string;

  @ApiProperty({
    type: String,
  })
  bankCode: string;

  @ApiProperty({
    type: String,
  })
  accountNumber: string;

  @ApiProperty({
    type: String,
  })
  accountName: string;
}

export class IposSettlementSettingDto {
  @ApiProperty({
    type: () => IposExternalAccountDetailDto,
    required: false,
  })
  externalAccount?: IposExternalAccountDetailDto;

  @ApiProperty({
    type: String,
    required: false,
  })
  settlementWalletId?: string;

  @ApiProperty({
    type: Boolean,
  })
  shouldSettleInternally: boolean;
}

export class CreateIposTerminalDto {
  @ApiProperty({
    type: String,
  })
  name: string;

  @ApiProperty({
    type: String,
  })
  terminalId: string;

  @ApiProperty({
    type: () => IposSettlementSettingDto,
  })
  settlementSetting: IposSettlementSettingDto;

  @ApiProperty({
    type: String,
  })
  pricingProfileId: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  pin?: string;
}

export class CreateIposTerminalResponseDto {
  @ApiProperty({
    type: String,
  })
  id: string;
}

export class ChargeProfilePercentageItemDto {
  @ApiProperty({
    type: Number,
  })
  percent: number;

  @ApiProperty({
    type: Number,
  })
  minimum: number;

  @ApiProperty({
    type: Number,
  })
  maximum: number;
}
export class ChargeProfileChannelItemDto {
  @ApiProperty({
    type: Number,
  })
  flatFee?: number;

  @ApiProperty({
    type: () => ChargeProfilePercentageItemDto,
  })
  percentFee?: ChargeProfilePercentageItemDto;
}
export class ChargeProfileChannelsDto {
  @ApiProperty({
    type: () => ChargeProfileChannelItemDto,
  })
  debitCard?: ChargeProfileChannelItemDto;

  @ApiProperty({
    type: () => ChargeProfileChannelItemDto,
  })
  nfcCard?: ChargeProfileChannelItemDto;

  @ApiProperty({
    type: () => ChargeProfileChannelItemDto,
  })
  nubanTransfer?: ChargeProfileChannelItemDto;

  @ApiProperty({
    type: () => ChargeProfileChannelItemDto,
  })
  qrCode?: ChargeProfileChannelItemDto;
}

export class CreateIposChargeProfileDto {
  @ApiProperty({
    type: String,
  })
  name: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  description?: string;

  @ApiProperty({
    type: () => ChargeProfileChannelsDto,
  })
  channels: ChargeProfileChannelsDto;

  @ApiProperty({
    enum: Object.values(IPOS_CHARGE_PROFILE_TYPE),
  })
  chargeProfileType: IPOS_CHARGE_PROFILE_TYPE;

  @ApiProperty({
    type: String,
    required: false,
  })
  chargeWalletId?: string;
}

export class CreateIposChargeProfileResponseDto {
  @ApiProperty({
    type: String,
  })
  id: string;
}

export class UpdateIposTerminalDto {
  @ApiProperty({
    type: String,
  })
  terminalId: string;

  @ApiProperty({
    type: () => IposExternalAccountDetailDto,
    required: false,
  })
  settlementAccoun?: IposExternalAccountDetailDto;

  @ApiProperty({
    type: String,
    required: false,
  })
  pricingProfileId?: string;
}

export class IposChargeNfcCardResponseInfoDto {
  @ApiProperty({ required: true, type: String })
  transactionRef: string;

  @ApiProperty({ required: true, type: String })
  qrCode: string;

  @ApiProperty({ required: true, type: String })
  cardPan: string;

  @ApiProperty({ required: true, type: Number })
  amount: number;

  @ApiProperty({ required: true, type: String })
  accountNumber: string;

  @ApiProperty({ required: true, type: String })
  customerName: string;

  @ApiProperty({ required: true, type: String })
  organizationName: string;

  @ApiProperty({ required: false, type: Number })
  discountAmount?: number;

  @ApiProperty({ required: true, type: String })
  date: string;

  @ApiProperty({
    enum: Object.values(POS_PAYMENT_CHANNEL),
  })
  channel: POS_PAYMENT_CHANNEL;
}

export class IposChargeNfcCardResponseDto {
  @ApiProperty({ required: true, type: Boolean })
  isTransactionPinSet: boolean;

  @ApiProperty({
    type: () => IposChargeNfcCardResponseInfoDto,
  })
  transactionInfo?: IposChargeNfcCardResponseInfoDto;
}

export class IposChargeNfcCardDto {
  @ApiProperty({ required: true, type: Number })
  amount: number;

  @ApiProperty({ required: true, type: String })
  cardPan: string;

  @ApiProperty({ required: true, type: String })
  eposTerminalId: string;

  @ApiProperty({ required: true, type: String })
  eposTerminalSerialNumber: string;

  @ApiProperty({ required: false, type: String })
  memo?: string;

  @ApiProperty({ required: true, type: String })
  transactionPin: string;

  @ApiProperty({ required: false, type: Number })
  discountInPercent?: number;

  @ApiProperty({ required: true, type: String })
  hash: string;

  @ApiProperty({
    enum: Object.values(POS_PAYMENT_CHANNEL),
  })
  channel: POS_PAYMENT_CHANNEL;
}

export class IposSetUserPinByCardPanDto {
  @ApiProperty()
  cardPan: string;

  @ApiProperty()
  pin: string;

  @ApiProperty()
  hash: string;
}

export class PosTerminalItem {
  @ApiProperty()
  terminalId: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  serialNumber?: string;
}
export class ListIposUnassignedTerminalsDto {
  @ApiProperty({
    type: Number,
  })
  total: number;

  @ApiProperty({
    type: Number,
  })
  count: number;

  @ApiProperty({
    type: () => PosTerminalItem,
    isArray: true,
  })
  list: PosTerminalItem[];
}

export class IposTerminalInfo {
  @ApiProperty({
    type: String,
    required: false,
  })
  accountNumber?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  nubanAccountNumber?: string;

  @ApiProperty({
    required: false,
  })
  externalSettlementAccount?: any;

  @ApiProperty({
    type: String,
    required: false,
  })
  name?: string;

  @ApiProperty({
    type: String,
  })
  terminalId: string;

  @ApiProperty({
    enum: Object.values(IPOS_SETTLEMENT_FREQUENCY),
  })
  settlementFrequency: IPOS_SETTLEMENT_FREQUENCY;
}

export class IposPagination {
  @ApiProperty({
    type: Number,
    required: false,
  })
  pageNumber?: number;

  @ApiProperty({
    type: Number,
    required: false,
  })
  pageSize?: number;
}

export type PosFundsInflowCallbackPayload = {
  Amount: number;
  Channel: string;
  CostOfInflow: number;
  DateOfTransaction: string;
  PayedProfileID: number;
  PaymentTerminalID: string;
  PaymentTerminalName: string;
  RRN: string;
  SenderAccountNumber: string;
  SenderBank: string;
  SenderName: string;
  TransactionID: number;
  WalletTopUpID: number;
  owner_id: string;
};

export type PosFailedInflowCallbackPayload = {
  AgentAccountNumber: {
    String: string;
    Valid: boolean;
  };
  Amount: string;
  DateCreated: any;
  HandshakeID: string;
  ID: number;
  Pan: string;
  Reference: string;
  Rrn: string;
  SerialNumber: string;
  ServiceFee: string;
  Stan: string;
  Status: string;
  StatusCode: string;
  StatusDescription: string;
  TerminalID: string;
  TransactionDate: string;
  TransactionType: string;
  owner_id: string;
};

export class UpdateIposChargeProfileDto {
  @ApiProperty({
    type: String,
    required: true,
  })
  chargeProfileId: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  name?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  description?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  chargeWalletId?: string;

  @ApiProperty({
    type: () => ChargeProfileChannelsDto,
    required: false,
  })
  chargeProfileChannels?: ChargeProfileChannelsDto;
}
