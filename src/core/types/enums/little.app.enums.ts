export enum LITTLE_APP_USER_ROLE {
  PARENT = 'parent',
  CHILD = 'child',
  STAFF = 'staff',
}

export enum LITTLE_APP_USER_STATUS {
  ACTIVE = 'active',
  GRADUATED = 'graduated',
}

export enum LITTLE_APP_WALLET_TYPE {
  PARENT_WALLET = 'parent_wallet',
  CHILD_SPEND_WALLET = 'child_spend_wallet',
  CHILD_SAVINGS_WALLET = 'child_savings_wallet',
  ORGANIZATION_SETTLEMENT_WALLET = 'organization_settlement_wallet',
  STAFF_SPEND_WALLET = 'staff_spend_wallet',
}

export enum LITTLE_APP_SCHOOL_ESTIMATED_POPULATION {
  SMALL = '1 - 200',
  MID_SMALL = '200 - 500',
  MEDIUM = '500 - 750',
  MID_LARGE = '750 - 1500',
  LARGE = 'above 1500',
}
