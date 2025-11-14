export enum SCHOOLABLE_PAY_WALLET_TYPE {
  BUSINESS_WALLET = 'business_wallet',
  PAYROLL_WALLET = 'payroll_wallet',
  FAMILY_TUITION_COLLECTION_WALLET = 'family_tuition_collection_wallet',
  STUDENT_TUITION_COLLECTION_WALLET = 'student_tuition_collection_wallet',
  PAYROLL_TAX_WALLET = 'payroll_tax_wallet',
  PAYROLL_PENSION_WALLET = 'payroll_pension_wallet',
  PAYROLL_HEALTH_INSURANCE_WALLET = 'payroll_health_insurance_wallet',
  PAYROLL_REVENUE_WALLET = 'payroll_revenue_wallet',
}

export enum SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE {
  APPROVER_FUNDS_TRANSFER_ROLE = 'approver_funds_transfer_role',
  INITIATOR_FUNDS_TRANSFER_ROLE = 'initiator_funds_transfer_role',
  OBSERVER_FUNDS_TRANSFER_ROLE = 'observer_funds_transfer_role',
}

export enum SCHOOLABLE_PAY_WITHDRAWAL_APPROVER_STATUS {
  WAITING_FOR_APPROVAL = 'waiting_for_approver',
  REJECTED = 'rejected',
  APPROVED = 'approved',
}
