export enum TIER {
  TIER_THREE = '3',
  TIER_TWO = '2',
  TIER_ONE = '1',
}

export enum ACCOUNT_TYPE {
  BUSINESS = 'bussiness',
  PERSONAL = 'personal',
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

export enum BUSINESS_TYPE {
  LIMITED_LIABILITY = 'limited_liability',
  SOLE_PROPRIETOR = 'sole_proprietor',
}

export enum DOCUMENT_VERIFICATION_TYPE {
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
  IMAGE_LIVENESS = 'image_liveness',
}

export enum DOCUMENT_VERIFICATION_STATUS {
  PENDING = 'pending',
  PROCESSING = 'processing',
  SUCCESSFUL = 'successful',
  UNSUCCESSFUL = 'unsuccessful',
}


export enum WALLET_KYC_TYPE {
  ORGANIZATION = 'organization',
  USER = 'user',
  GENERIC = 'generic'
}

export enum WALLET_KYC_TIER_LEVELS {
  TIER_ONE = 'tier_1',
  TIER_TWO = 'tier_2',
  TIER_THREE = 'tier_3',
  TIER_INFINITE = 'tier_infinite'
}

export enum WALLET_KYC_REQUEST_STATUS {
  PENDING = 'pending',
  APPROVED = 'approved',
  UNAPPROVED = 'unapproved',
}
