export enum AuditLogEvents {
  AUTHENTICATION = 'authentication',
  PASSWORD_RESET = 'password reset',
  ACCOUNT_CREATION = 'account creation',
  FAMILY_CREATION = 'family creation',
  FAMILY_MEMBER_CREATION = 'family member creation',
  FAMILY_MODIFICATION = 'family modification',
  ORG_CREATION = 'organization creation',
  FAMILY_DELETED = 'family deleted',
  PRODUCT_CREATION = 'product creation',
  INVOICE_CREATION = 'invoice creation',
  INVOICING = 'invoicing',
}

export enum AuditAuth {
  OAUTH = 'oauth',
  SAML = 'saml',
  JWT = 'jwt',
  NONE = 'none',
}

export enum AuditLogOutcomes {
  SUCCESS = 'success',
  FAILED = 'failed',
  WARNING = 'warning',
  REJECTED = 'rejected',
}
