export enum POS_OWNER_TYPE {
  ORGANIZATION = 'organization',
  INDIVIDUAL = 'individual',
}

export enum POS_SETTLEMENT_FREQUENCY {
  SIX_HOURLY = 'six_hourly',
  END_OF_DAY = 'end_of_day',
  MANUAL = 'manual',
}

export enum POS_TERMINAL_TYPE {
  VIRTUAL = 'virtual',
  PHYSICAL = 'physical',
}

export enum POS_TRANSACTION_STATUS {
  PENDING = 'pending',
  FAILED = 'failed',
  SUCCESSFUL = 'successful',
}

export enum POS_TRANSACTION_SETTLEMENT_STATUS {
  PENDING = 'pending',
  FAILED = 'failed',
  SETTLED = 'settled',
  PROCESSING = 'processing',
}

export enum POS_SETTLEMENT_TYPE {
  MANUAL = 'manual',
  AUTOMATIC = 'automatic',
}

export enum POS_PAYMENT_CHANNEL {
  DEBIT_CARD = 'debit_card',
  NFC_CARD = 'nfc_card',
  NUBAN_INFLOW = 'nuban_inflow',
  QRCODE = 'qr_code',
}

export enum IPOS_SETTLEMENT_FREQUENCY {
  SIX_HOURLY = 'six_hourly',
  THREE_HOURLY = 'three_hourly',
  ONE_HOURLY = 'one_hourly',
  EVERY_TEN_MINUTES = 'every_ten_minutes',
  END_OF_DAY = 'end_of_day',
}

export enum IPOS_CHARGE_PROFILE_TYPE {
  POS = 'pos',
  VIRTUAL_ACCOUNT = 'virtual_account',
  PAYROLL = 'payroll',
}

export enum VIRTUAL_ACCOUNT_SETTLEMENT_FREQUENCY {
  SIX_HOURLY = 'six_hourly',
  THREE_HOURLY = 'three_hourly',
  ONE_HOURLY = 'one_hourly',
  EVERY_TEN_MINUTES = 'every_ten_minutes',
  END_OF_DAY = 'end_of_day',
}

export enum QUEUED_POS_TRANSACTION_STATUS {
  PENDING = 'pending',
  FAILED = 'failed',
  SUCCESSFUL = 'successful',
}

export enum QUEUED_POS_TRANSACTION_TYPE {
  LITTLE_APP_NFC_CHARGE = 'little_app_nfc_charge',
  REVSTACK_APP_NFC_CHARGE = 'revstack_app_nfc_charge',
  PAYED_POS_NFC_CHARGE = 'payed_pos_nfc_charge',
  PAYED_POS_CHARGE_NUBAN = 'payed_pos_charge_nuban',
  IPOS_NFC_CHARGE = 'ipos_nfc_charge',
  CORE_POS_CARDLESS_WITHDRAWAL = 'core_pos_cardeless_withdrawal'
}
