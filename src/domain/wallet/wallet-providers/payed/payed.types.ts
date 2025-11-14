export type CreateVirtualAccountAsyncRequest = {
  addresses: {
    address: string;
    city?: string;
    country?: string;
    label: string;
    latitude?: string;
    longitude?: string;
    state?: string;
  }[];
  contact_birth_date?: string;
  contact_first_name?: string;
  contact_gender: 'male' | 'female';
  contact_last_name?: string;
  contact_middle_name?: string;
  emails: {
    email_address: string;
    label: string;
  }[];
  first_business_anniversary?: string;
  name: string;
  phone_numbers: {
    label: string;
    phone_number: string;
  }[];
  reference?: string;
};

export type CreateVirtualAccountSyncRequest = {
  provider: 'sterling' | 'readycash';
  account_name: string;
  make_default?: boolean;
  reference?: string;
};

export type UpdateVirtualAccountSyncRequest = {
  account_name: string;
};

export type CreateVirtualAccountAsyncResponse = {
  status: string;
  data: any;
};

export type CreateVirtualAccountSyncResponse = {
  id: number;
  payed_account_profile_id: number;
  provider: string;
  account_reference: string;
  account_name: string;
  account_number: string;
  bank_code: string;
  bank_name: string;
};

export type GetCustomerAccountResponse = {
  data: {
    id: number;
    created_at: string;
    payed_account_profile_id: number;
    contact_last_name: string;
    contact_first_name: string;
    contact_middle_name: string;
    contact_gender: string;
    contact_birth_date?: string;
    first_business_anniversary?: string;
    customer_phone_numbers: {
      id: number;
      created_at: string;
      customer_id: number;
      label: string;
      phone_number: string;
    }[];
    customer_emails: {
      id: number;
      created_at: string;
      customer_id: string;
      label: string;
      email_address: string;
    }[];
    customer_addresses: [];
    customer_virtual_bank_accounts: {
      id: number;
      created_at: string;
      customer_id: number;
      account_name: string;
      account_number: string;
      account_reference: string;
      bank_code: string;
      bank_name: string;
    }[];
    customer_bank_accounts: any[];
    name: string;
    payed_user_id: number;
  };
  status: string;
};

export type InitiateExternalBankTransferRequest = {
  reference?: string;
  bank_code: string;
  bank_name: string;
  account_number: string;
  account_name: string;
  amount: number;
  narration: string;
};

export type InitiateExternalBankTransferResponse = {
  internalTransactionId?: string;
  data: {
    id: number;
    created_at: string;
    updated_at: string;
    payed_account_profile_id: number;
    payed_account_profile?: number;
    initiated_by_user_id: number;
    user_id: number;
    reference: string;
    provider: string;
    provider_reference: string;
    bank_code: string;
    bank_name: string;
    account_number: string;
    account_name: string;
    amount: number;
    fee: number;
    narration: string;
    callback_url: string;
    is_completed: boolean;
    is_successful: boolean;
    transaction_id: number;
    transaction: {
      id: number;
      created_at: string;
      updated_at: string;
      payed_account_profile_id: number;
      payed_account_profile?: number;
      initiated_by_user_id: number;
      user_id: number;
      description: string;
      currency: string;
      amount: number;
      is_credit: false;
      transactable_type: string;
      transactable_id: number;
      active_device_id: number;
      value_amount: number;
      fee_charged: number;
      is_effected?: boolean;
      balance_before?: number;
      balance_after?: number;
    };
    denied_at?: string;
    activity_state: string;
    approved_at: string;
    approved_by: number;
    approval_request?: string;
    value_amount: number;
    fee_charged: number;
    currency: string;
    wallet_provider: string;
  };
  success: boolean;
};

export type PayedEventPayload<T> = {
  event: string;
  data: T;
};

export type InitiateExternalBackTransferCallbackPayload = PayedEventPayload<{
  is_completed: boolean;
  is_successful: boolean;
  amount: number;
  fee: number;
  reference: string;
  transaction_id: string;
  transfer_id: number;
  account_id: number;
}>;

export type InflowVirtualAccountCallbackPayload = PayedEventPayload<{
  channel: string;
  amount: number;
  fee: number;
  account_id: number;
  transaction_reference: number;
  account_number: string;
  customer: {
    id: number;
    name: string;
    phones: string[];
    emails: string[];
  };
}>;

export type NewVirtualAccountCallbackPayload = PayedEventPayload<{
  id: number;
  account_id: number;
  provider: string;
  account_reference: string;
  account_number: string;
  bank_code: string;
  bank_name: string;
  customer: {
    id: number;
    name: string;
    phones: string[];
    emails: string[];
  };
}>;

export type ResolveAccountNameRequest = {
  account_number: string;
  bank_code: string;
};

export type ResolveAccountNameResponse = {
  account_name: string;
};

export type ListBanksResponse = {
  cbn: string;
  code: string;
  id: number;
  is_active: true;
  name: string;
  supports_readycash_ussd_funding: boolean;
};
