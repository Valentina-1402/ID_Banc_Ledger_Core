export enum CardStatus {
  INACTIVE = 'inactive',
  ACTIVE = 'active',
  CANCELLED = 'cancelled',
  BLOCKED = 'blocked',
  UNLINKED = 'unlinked',
  UNASSIGNED = 'unassigned',
}

export enum CardType {
  VIRTUAL = 'virtual',
  PHYSICAL = 'physical',
  CASH_CARD = 'cash_card',
}

export enum CardScheme {
  VERVE = 'verve',
  MASTERCARD = 'mastercard',
  VISA = 'visa',
  LITTLE_SMART = 'little_smart',
  CASH_CARD = 'cash_card',
  CUSTOMER = 'customer',
}

export enum CardProvider {
  READYCASH = 'readycash',
  LITTLE_CARD = 'little_card',
}

export enum CardRequestStatus {
  PAID = 'paid',
  CUSTOMIZED = 'customized',
  PENDING = 'pending',
  READY = 'ready',
  DISPATCHED = 'dispatched',
  DELIVERED = 'delivered',
}

export enum CardIssuer {
  POLARIS_BANK = 'polaris_bank',
  ACCESS_BANK = 'access_bank',
  LITTLE_CARD = 'little_card',
  REVSTACK_CARD = 'revstack_card',
}

export enum CardRequestType {
  NEW = 'new',
  RENEWAL = 'renewal',
}

export enum CardSpendChannel {
  WEB = 'web',
  ATM = 'atm',
  POS = 'pos',
  SCHOOLABLE_POS = 'schoolable_pos',
}

export enum CardDistributionType {
  DELIVERY = 'delivery',
  PICKUP = 'pickup',
}

export interface ICard {
  id: string;
  userId: string;
  organizationId?: string;
  appId?: string;
  walletId: string;
  expiryMonth: string;
  expiryYear: string;
  pan: string;
  serialNumber: string;
  issuer: CardIssuer;
  provider: CardProvider;
  spendChannels: CardSpendChannel;
  type: CardType;
  status: CardStatus;
  scheme: CardScheme;
  createdAt: string;
  updatedAt?: string;
}
