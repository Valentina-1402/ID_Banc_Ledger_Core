export enum TIER {
  TIER_THREE = '3',
  TIER_TWO = '2',
}

export enum TIER_LEVELS {
  TIER_ONE = 'TIER 1',
  TIER_TWO = 'TIER 2',
  TIER_THREE = 'TIER 3',
}

export enum ACCOUNT_TYPE {
  BUSSINESS = 'bussiness',
  PERSONAL = 'personal',
}

export enum CUSTOMER_TYPE {
  ORGANIZATION = 'organization',
  USER = 'user',
}

export enum ID_TYPE {
  PASSPORT = 'passport',
  DRIVER_LICENSE = 'driver_license',
  NIN = 'nin',
  VNIN = 'vnin',
  VOTERS_CARD = 'voters_card',
}

export enum UPGRADE_REQUEST_STATUS {
  PENDING = 'pending',
  APPROVED = 'approved',
  UNAPPROVED = 'unapproved',
}

export enum BUSSINES_TYPE {
  LIMITED_LIABILITY = 'limited_liability',
  SOLE_PROPRIETOR = 'sole_proprietor',
}

export enum DUCOMENT_VERIFICATION_TYPE {
  PASSPORT = 'passport',
  DRIVER_LICENSE = 'driver_license',
  NIN = 'nin',
  VNIN = 'vnin',
  PREPARED_METER_NUMBER = 'prepared_meter_number',
  CAC = 'cac',
  ACCOUNT_NUMBER = 'account_number',
  BVN = 'bvn',
  TIN = 'tin',
  BVN360VIEW = 'bvn360view',
  SHARE_HOLDER_DETAILS = 'shareholderdetails',
}

export enum DUCOMENT_VERIFICATION_STATUS {
  PENDING = 'pending',
  PROCESSING = 'processing',
  SUCCESSFUL = 'successful',
  UNSUCCESSFUL = 'unsuccessful',
}
