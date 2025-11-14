export enum USER_TYPE {
  USER = 'user',
  ADMIN = 'admin',
  SUPER_ADMIN = 'super_admin',
}

export const userType = Object.values(USER_TYPE);

export enum IDENTITY_TYPE {
  NIN = 'vnin',
  BVN = 'bvn',
  PASSPORT = 'passport',
  DRIVERS_LICENSE = 'drivers-license',
}

export const identityType = Object.values(IDENTITY_TYPE);

export enum KYB_STATUS {
  VERIFIED = 'verified',
  PENDING = 'pending',
  FAILED = 'failed',
}

export const kybStatus = Object.values(KYB_STATUS);

export enum ORGANIZATION_MEMBER_ROLE {
  OWNER = 'owner',
  ADMIN = 'admin',
  CUSTOMER_SUPPORT = 'customer support',
  ACCOUNTANT = 'accountant',
  DEVELOPER = 'developer',
  SUPER_ADMIN = 'super admin',
}

export enum API_ORGANIZATION_MEMBER_ROLE {
  ADMIN = 'admin',
  CUSTOMER_SUPPORT = 'customer support',
  ACCOUNTANT = 'accountant',
  DEVELOPER = 'developer',
  SUPER_ADMIN = 'super admin',
}

export enum ORGANIZATION_MEMBER_STATUS {
  ACTIVE = 'active',
  INVITED = 'invited',
  REJECTED = 'rejected',
  PENDING = 'pending',
  REMOVED = 'removed',
  INACTIVE = 'inactive',
}

export const organizationMemberRole = Object.values(ORGANIZATION_MEMBER_ROLE);
export const organizationMemberStatus = Object.values(
  ORGANIZATION_MEMBER_STATUS,
);

export enum SHAREHOLDER_STATUS {
  VERIFIED = 'verified',
  PENDING = 'pending',
  FAILED = 'failed',
}

export const shareholderStatus = Object.values(SHAREHOLDER_STATUS);

export enum API_KEY_TYPE {
  TEST = 'test',
  LIVE = 'live',
}

export enum REGISTRATION_TYPE {
  FREE_ZONE = 'free_zone',
  BUSINESS_NAME = 'name_registration',
  INCORPORATED_TRUSTEES = 'incorporated_trustees',
  GOVERNMENT_ENTITY = 'government_entity',
  PRIVATE_BY_GOVT = 'government_private_entity',
  COOPERATIVE_SOCIETY = 'cooperative_society',
  PRIVATE_COMPANY = 'private_incorporated_company',
  PUBLIC_COMPANY = 'public_incorporated_company',
}

export const registrationType = Object.values(REGISTRATION_TYPE);

export enum ORGANIZATION_STRUCTURE {
  PRE_2017 = 'pre_2017',
  FRM_2017_TO_2020 = '2017_nov_2020',
  BEYOND_2020 = 'december_2020_to_date',
}

export const organizationStructure = Object.values(ORGANIZATION_STRUCTURE);

export const dobRegex =
  /(((0|1)[0-9]|2[0-9]|3[0-1])-(0[1-9]|1[0-2])-((19|20)\d\d))$/;

export enum CUSTOMER_TIERS {
  LEVEL_0 = '0',
  LEVEL_1 = '1',
  LEVEL_2 = '2',
  LEVEL_3 = '3',
}

export const customerTier = Object.values(CUSTOMER_TIERS);

export enum TransactionStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
}

export enum LedgerAccountStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
}

export enum LedgerBook {
  GENERAL_JOURNER = 'general_journal',
  CASH_RECEIPT = 'cash_receipt',
}

export enum JournalType {
  CREDIT = 'credit',
  DEBIT = 'debit',
}

export enum LedgerAccountType {
  ASSET = 'asset',
  LIABILITY = 'liability',
  EQUITY = 'equity',
  REVENUE = 'revenue',
  EXPENSIS = 'expensis',
}

export enum AccountBlockStatus {
  OPEN = 'open',
  CLOSE = 'close',
}

export enum BlockkSearchStatus {
  RIGHT_ONLY = 'right_only',
  LEFT_ONLY = 'left_only',
  WITHIN_BLOCK = 'within_block',
  NOT_IN_ANY_BLOCK = 'not_in_any_block',
}

export enum WalletStatus {
  ACTIVE = 'active',
  BLOCKED = 'blocked',
}

export enum WalletOverdraftStatus {
  PASSED_DUE_DATE = 'passed_due_date',
  MORATORIUM_PERIOD = 'moratorium_period',
  GOOD_STANDING = 'good_standing',
}

export enum WalletOverdraftSessionStatus {
  IN_PROGRESS = 'in_progress',
  PAUSED = 'paused',
  COMPLETED = 'completed',
}

export enum WalletOverdraftTransactionStatus {
  PENDING = 'pending',
  SUCCESSFUL = 'successful',
  FAILED = 'failed',
}

export enum WalletProvider {
  READYCASH = 'readycash',
  STERLING = 'sterling',
  PAYED = 'payed',
  CONE = 'cone',
}

export enum ORG_VERIFICATION_STATUS {
  AWAITING = 'awaiting',
  PENDING = 'pending',
  UNDER_REVIEW = 'under review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export const orgVerificationStatus = Object.values(ORG_VERIFICATION_STATUS);

export enum PaymentMethod {
  POS = 'pos',
  BANK_TRANSFER = 'bank_transfer',
  CARD = 'card',
  WALLET_TO_WALLET = 'wallet_to_wallet',
  DEBIT_CARD = 'debit_card',
  NFC_CARD = 'nfc_card',
  POS_NUBAN_INFLOW = 'pos_nuban_inflow',
  QR_CODE = 'qr_code',
}

export enum WalletTransactionStatus {
  PENDING = 'pending',
  SUCCESSFUL = 'successful',
  FAILED = 'failed',
}

export enum WalletTransactionType {
  EXTERNAL = 'external',
  INTERNAL = 'internal',
}

export enum LocationCheckType {
  CHECK_IN = 'check_in',
  CHECK_OUT = 'check_out',
}

export enum EntityType {
  USER = 'user',
  ORGANIZATION = 'organization',
}

export enum APP_STATUS {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DELETED = 'deleted',
}

// Revstack
export enum REVSTACK_WALLET_OWNER_TYPE {
  CUSTOMER = 'customer',
  VENDOR = 'vendor',
  ORGANIZATION = 'organization',
  CUSTOMER_GROUP = 'customer_group',
  TEAM_MEMBER = 'team_member',
}

export const revstackWalletOwnerType = Object.values(
  REVSTACK_WALLET_OWNER_TYPE,
);

export enum TRANSACTION_CHARGE_TYPE {
  FLAT_CHARGE = 'flat_charge',
  PERCENTAGE_CHARGE = 'percentage_charge',
}

export enum IBS_USER_TYPE {
  ADMIN = 'admin',
  BOOK_KEEPER = 'book_keeper',
  CUSTOM = 'custom'
}

export enum IBS_WALLET_TYPE {
  SPEND = 'spend',
  OVERDRAFT = 'overdraft',
  TREASURY = 'treasury'
}

export enum IBS_BENEFICIARY_ACCOUNT_TYPE {
  INTERNAL = 'internal',
  EXTERNAL = 'external',
}

export enum IBS_BENEFICIARY_ACCOUNT_STATUS {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending'
}

export enum IBS_ROLE_PRIVILEGE_STATUS {
  ACTIVE = 'active',
  INACTIVE = 'inactive'
}

export enum IBS_WALLET_TRANSACTION_CATEGORY_STATUS {
  ACTIVE = 'active',
  INACTIVE = 'inactive'
}

export enum IBS_USER_DEVICE_STATUS {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending'
}

export enum IBS_USER_WALLET_PRIVILEGE_STATUS {
  ACTIVE = 'active',
  INACTIVE = 'inactive'
}

export enum IBS_TRANSFER_TYPE {
  INTERNAL = 'internal',
  EXTERNAL = 'external'
}

export enum IBS_PENDING_TRANSACTION_STATUS {
  PENDING = 'pending',
  APPROVED = 'approved',
  CANCELLED = 'cancelled'
}


export const ibsUserType = Object.values(IBS_USER_TYPE);

export const ibsUserDeviceStatus = Object.values(IBS_USER_DEVICE_STATUS);

export enum VIRTUAL_ACCOUNT_SESSION_TYPE {
  STATIC = 'static',
  DYNAMIC = 'dynamic',
}

export enum TAG_TYPE {
  WALLET = 'wallet',
  CUSTOMER = 'customer',
  BUSINESS = 'business'
}

export enum LedgerLienStatus {
  PENDING = 'pending',
  DEBITED = 'debited',
  REVERSED = 'reversed',
}
