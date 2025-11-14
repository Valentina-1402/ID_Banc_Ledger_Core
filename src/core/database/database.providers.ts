import { APP_REPOSITORIES } from '../constants';
import { AccessLocationRepository } from './repositories/access-locations.repo';
import { AccountBlockRepository } from './repositories/account-block.repo';
import { ApiKeyRepository } from './repositories/api-key.repo';
import { BlacklistedTokenRepository } from './repositories/blacklisted-repository';
import { BlockMetaRepository } from './repositories/block-meta.repo';
import { ChartOfAccountRepository } from './repositories/chart-of-account.repo';
import { CheckInCheckoutRepository } from './repositories/checkin-checkout.repo';
import { CustomerUpgradeRepository } from './repositories/customer-upgrade.repo';
import { DocumentsVerificationRepository } from './repositories/documents-verifications.repo';
import { EventLogRepository } from './repositories/event-log.repo';
import { FamilyDatabaseRepoProvider } from './repositories/family/provider';
import { JournalRepository } from './repositories/journal.repo';
import { LedgerAccountRepository } from './repositories/ledger-account.repo';
import { OrganizationMemberRepository } from './repositories/organization-member.repo';
import { OrganizationRepository } from './repositories/organization.repo';
import { OtpRepository } from './repositories/otp.repo';
import { ProductCategoryRepository } from './repositories/product-category.repo';
import { ProductImageRepository } from './repositories/product-image.repo';
import { ProductOptionValueRepository } from './repositories/product-option-value.repo';
import { ProductOptionRepository } from './repositories/product-option.repo';
import { ProductVariantRepository } from './repositories/product-variant.repo';
import { ProductRepository } from './repositories/product.repo';
import { PosCallbackRepository } from './repositories/pos-callback.repo';
import { PosPaymentProcessorRepository } from './repositories/pos-payment-processor.repo';
import { PosTerminalProfileRepository } from './repositories/pos-profile.repo';
import { PosSettlementGroupRepository } from './repositories/pos-settlement-group.repo';
import { PosSettlementRepository } from './repositories/pos-settlement.repo';
import { PosTerminalRepository } from './repositories/pos-terminal.repo';
import { PosTransactionRepository } from './repositories/pos-transactions.repo';
import { TransactionRepository } from './repositories/transaction.repo';
import { UserRepository } from './repositories/user.repo';
import { WalletProviderLinksRepository } from './repositories/wallet-provider-links.repo';
import { WalletTransactionRepository } from './repositories/wallet-transaction.repo';
import { WalletRepository } from './repositories/wallet.repo';
import { LittleAppProviders } from './repositories/little/providers';
import { AppRepository } from './repositories/app.repo';
import { InvoiceRepository } from './repositories/invoice/invoice.repo';
import { InvoiceItemsRepository } from './repositories/invoice/invoice-items.repo';
import { InvoiceCommentsRepository } from './repositories/invoice/invoice-comments.repo';
import { InvoiceActivitiesRepository } from './repositories/invoice/invoice-activities.repo';
import { InvoiceTaxDiscountRepository } from './repositories/invoice/invoice-tax-discount.repo';
import { CardRepository } from './repositories/cards.repo';
import { NfcCardsRepository } from './repositories/nfc-cards.repo';
import { RevstackAppProviders } from './repositories/revstack/providers';
import { RevstackCustomerRepository } from './repositories/revstack/customer/customer.repo';
import { RevstackCustomerGroupRepository } from './repositories/revstack/customer/customer-group.repo';
import { RevstackCustomerCardRepository } from './repositories/revstack/customer/customer-card.repo';
import { RevstackCustomerWalletRepository } from './repositories/revstack/customer/customer-wallet.repo';
import { RevstackVendorRepository } from './repositories/revstack/revstack-app-vendor.repo';
import { RevstackAppWalletRepository } from './repositories/revstack/revstack-app-wallet.repo';
import { RevstackAppGroupRepository } from './repositories/revstack/revstack-app-group.repo';
import { RevStackAppInvoicesRepository } from './repositories/revstack/revstack-app-invoices.repo';
import { RevstackAppInvoiceTransactionsRepository } from './repositories/revstack/revstack-app-invoice-transactions.repo';
import { RevstackAppPaymentRepository } from './repositories/revstack/revstack-app-payment.repo';
import { RevstackAppProductRepository } from './repositories/revstack/revstack-app-product.repo';
import { RevstackAppOrganizationMembersRepository } from './repositories/revstack/revstack-app-organization-members.repo';
import { RevstackAppOrganizationRepository } from './repositories/revstack/revstack-app-organization.repo';
import { EmployeeAppRepository } from './repositories/employee/employee-app.repo';
import { EmployeeAppEmployerRepository } from './repositories/employee/employee-app-employer.repo';
import { EmployeeAppEmployeeRepository } from './repositories/employee/employee-app-employee.repo';
import { PayrollProviders } from './repositories/payroll/provider';
import { TransactionLimitRepository } from './repositories/transaction-limit.repo';
import { WalletActivityRepository } from './repositories/wallet-activity/wallet-activity.repo';
import { WalletEventLogRepository } from './repositories/wallet-activity/wallet-event-log.repo';
import { WalletReportSummaryRepository } from './repositories/wallet-activity/wallet-report-summary.repo';
import { PosVendorRepository } from './repositories/pos-vendor.repo';
import { PosVendorSettlementApprovalRepository } from './repositories/pos-vendor-settlement-approval.repo';
import { CustomerAppProviders } from './repositories/customer/providers';
import { TransactionChargeRepository } from './repositories/transaction-charge.repo';
import { SchoolableWalletRepository } from './repositories/schoolable-wallet.repo';
import { SchoolablePayProviders } from './repositories/schoolable-pay/providers';
import { AppCardSchemeRepository } from './repositories/app-card-scheme.repo';
import { PosFailedTransactionRepository } from './repositories/pos-failed-transaction.repo';
import { FormProgressRepository } from './repositories/form-progress.repo';
import { EmployeeAppWebhookLogRepository } from './repositories/employee/employee-app-webhook-log.repo';
import { WebhookRepository } from './repositories/webhook.repo';
import { VirtualWalletBalanceRepository } from './repositories/virtual-wallet-balance.repo';
import { WalletOverdraftRepository } from './repositories/wallet-overdraft.respo';
import { WalletOverdraftTransactionRepository } from './repositories/wallet-overdraft-transaction.repo';
import { WalletOverdraftSessionRepository } from './repositories/wallet-overdraft-session.repo';
import { PayedOnecollectBusinessRepository } from './repositories/payed-pos/onecollect-business.repo';
import { PayedOnecollectTerminalRepository } from './repositories/payed-pos/onecollect-terminal.repo';
import { VirtualAccountSessionRepository } from './repositories/virtual-account-session.repo';
import { IposTerminalRepository } from './repositories/ipos-terminal.repo';
import { IposPriceProfileRepository } from './repositories/ipos-price-profile.repo';
import RevstackAppLocationsRepository from './repositories/revstack/revstack-app-locations.repo';
import { IbsOrganizationRepository } from './repositories/employee/ibs-organization.repo';
import { IbsPendingTransactionRepository } from './repositories/employee/ibs-pending-transaction.repo';
import { IbsUserDeviceRepository } from './repositories/employee/ibs-user-device.repo';
import { IbsOrganizationMemberRepository } from './repositories/employee/ibs-organization-member.repo';
import { IbsAuditRepository } from './repositories/employee/ibs-audit.repo';
import { IbsUserRepository } from './repositories/employee/ibs-user.repo';
import { VirtualAccountPoolRepository } from './repositories/virtual-account-pool.repo';
import { VirtualAccountProfileRepository } from './repositories/virtual-account-profile.repo';
import { IbsRolePrivilegeRepository } from './repositories/employee/ibs-user-role-privileges.repo';
import { IbsUserWalletPrivilegeRepository } from './repositories/employee/ibs-user-wallet-privileges.repo';
import { IbsUserPrivilegeRepository } from './repositories/employee/ibs-user-privileges.repo';
import { WalletOverdraftProfileRepository } from './repositories/wallet-overdraft-profile.repo';
import { IbsWalletRepository } from './repositories/employee/ibs-wallet.repo';
import { IbsWalletBeneficiaryRepository } from './repositories/employee/ibs-wallet-beneficiary.repo';
import { IbsWalletTransactionCategoryRepository } from './repositories/employee/ibs-wallet-transaction-categories.repo';
import { IbsWalletTransactionMemoRepository } from './repositories/employee/ibs-transaction-memo.repo';
import IbsTransactionCategoryModel from './models/ibs-transaction-category.model';
import { KycCustomerWalletProfileRepository } from './repositories/kyc-customer-wallet-profile.repo';
import { TransactionSessionRepository } from './repositories/transaction-session.repo';
import { TaggedItemRepository } from './repositories/tagged-item.repo';
import { TagRepository } from './repositories/tag.repo';
import { LedgerLienRepository } from './repositories/ledger-lien.repo';
import { QueuedPosTransactionRepository } from './repositories/queued-post-transaction.repo';
import { WalletKycRepository } from './repositories/wallet-kyc.repo';
import { WalletProfileRepository } from './repositories/wallet-profile.repo';

export const databaseProviders = [
  {
    provide: APP_REPOSITORIES.USER,

    useFactory: () => {
      return new UserRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.ORGANIZATION,
    useFactory: () => {
      return new OrganizationRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.ORGANIZATION_MEMBERS,
    useFactory: () => {
      return new OrganizationMemberRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.API_KEY,
    useFactory: () => {
      return new ApiKeyRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.OTP,
    useFactory: () => {
      return new OtpRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.ACCOUNT_BLOCK,
    useFactory: () => {
      return new AccountBlockRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.ACCESS_LOCATIONS,
    useFactory: () => {
      return new AccessLocationRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.BLOCK_META,
    useFactory: () => {
      return new BlockMetaRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.CHART_OF_ACCOUNT,
    useFactory: () => {
      return new ChartOfAccountRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.JOURNAL,
    useFactory: () => {
      return new JournalRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.LEDGER_ACCOUNT,
    useFactory: () => {
      return new LedgerAccountRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.TRANSACTION,
    useFactory: () => {
      return new TransactionRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.WALLET_PROVIDER_LINKS,
    useFactory: () => {
      return new WalletProviderLinksRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.WALLET_TRANSACTION,
    useFactory: () => {
      return new WalletTransactionRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.WALLET,
    useFactory: () => {
      return new WalletRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.CUSTOMER_UPGRADE,
    useFactory: () => {
      return new CustomerUpgradeRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.DOCUMENTS_VERIFICATIONS,
    useFactory: () => {
      return new DocumentsVerificationRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.BLACKLISTED_TOKENS,
    useFactory: () => {
      return new BlacklistedTokenRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.EVENT_LOGS,
    useFactory: () => {
      return new EventLogRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.PRODUCTS,
    useFactory: () => {
      return new ProductRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.PRODUCT_CATEGORY,
    useFactory: () => {
      return new ProductCategoryRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.PRODUCT_IMAGE,
    useFactory: () => {
      return new ProductImageRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.PRODUCT_OPTIONS,
    useFactory: () => {
      return new ProductOptionRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.PRODUCT_OPTION_VALUES,
    useFactory: () => {
      return new ProductOptionValueRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.PRODUCT_VARIANTS,
    useFactory: () => {
      return new ProductVariantRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.POS_CALLBACK,
    useFactory: () => {
      return new PosCallbackRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.POS_PAYMENT_PROCESSOR,
    useFactory: () => {
      return new PosPaymentProcessorRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.POS_PROFILE,
    useFactory: () => {
      return new PosTerminalProfileRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.POS_SETTLEMENT,
    useFactory: () => {
      return new PosSettlementRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.POS_SETTLEMENT_GROUP,
    useFactory: () => {
      return new PosSettlementGroupRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.POS_TERMINAL,
    useFactory: () => {
      return new PosTerminalRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.POS_TRANSACTION,
    useFactory: () => {
      return new PosTransactionRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.CHECKIN_CHECKOUT,
    useFactory: () => {
      return new CheckInCheckoutRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.CARD,
    useFactory: () => {
      return new CardRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.NFC_CARD,
    useFactory: () => {
      return new NfcCardsRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.APP,
    useFactory: () => {
      return new AppRepository();
    },
  },

  ...FamilyDatabaseRepoProvider,
  ...LittleAppProviders,
  ...RevstackAppProviders,
  ...CustomerAppProviders,
  ...PayrollProviders,

  {
    provide: APP_REPOSITORIES.INVOICE_TAX_DISCOUNT,
    useFactory: () => {
      return new InvoiceTaxDiscountRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.INVOICE_ACTIVITIES,
    useFactory: () => {
      return new InvoiceActivitiesRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.INVOICE_COMMENTS,
    useFactory: () => {
      return new InvoiceCommentsRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.INVOICE_ITEMS,
    useFactory: () => {
      return new InvoiceItemsRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.INVOICE,
    useFactory: () => {
      return new InvoiceRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_CUSTOMER,
    useFactory: () => {
      return new RevstackCustomerRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_CUSTOMER_GROUP,
    useFactory: () => {
      return new RevstackCustomerGroupRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_CUSTOMER_CARD,
    useFactory: () => {
      return new RevstackCustomerCardRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_CUSTOMER_WALLET,
    useFactory: () => {
      return new RevstackCustomerWalletRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_VENDOR,
    useFactory: () => {
      return new RevstackVendorRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_WALLET,
    useFactory: () => {
      return new RevstackAppWalletRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_GROUP,
    useFactory: () => {
      return new RevstackAppGroupRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_INVOICE,
    useFactory: () => {
      return new RevStackAppInvoicesRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_INVOICE_TRANSACTIONS,
    useFactory: () => {
      return new RevstackAppInvoiceTransactionsRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_PAYMENT,
    useFactory: () => {
      return new RevstackAppPaymentRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_PRODUCT,
    useFactory: () => {
      return new RevstackAppProductRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_ORGANIZATION,
    useFactory: () => {
      return new RevstackAppOrganizationRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_ORGANIZATION_MEMBER,
    useFactory: () => {
      return new RevstackAppOrganizationMembersRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.EMPLOYEE_APP,
    useFactory: () => {
      return new EmployeeAppRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.IBS_ORGANIZATION,
    useFactory: () => {
      return new IbsOrganizationRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.IBS_MEMBER_ORGANIZATION,
    useFactory: () => {
      return new IbsOrganizationMemberRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.IBS_AUDIT,
    useFactory: () => {
      return new IbsAuditRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.IBS_ROLE_PRIVILEGE,
    useFactory: () => {
      return new IbsRolePrivilegeRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.IBS_WALLET_PRIVILEGE,
    useFactory: () => {
      return new IbsUserWalletPrivilegeRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.IBS_USER_PRIVILEGE,
    useFactory: () => {
      return new IbsUserPrivilegeRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.IBS_USER_DEVICE,
    useFactory: () => {
      return new IbsUserDeviceRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.IBS_USER,
    useFactory: () => {
      return new IbsUserRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.IBS_WALLET,
    useFactory: () => {
      return new IbsWalletRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.IBS_WALLET_BENEFICIARY,
    useFactory: () => {
      return new IbsWalletBeneficiaryRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.IBS_WALLET_TRANSACTION_CATEGORY,
    useFactory: () => {
      return new IbsWalletTransactionCategoryRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.IBS_TRANSACTION_CATEGORY,
    useFactory: () => {
      return new IbsTransactionCategoryModel();
    },
  },
  {
    provide: APP_REPOSITORIES.IBS_TRANSACTION_MEMO,
    useFactory: () => {
      return new IbsWalletTransactionMemoRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.IBS_PENDING_TRANSACTION,
    useFactory: () => {
      return new IbsPendingTransactionRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.EMPLOYEE_APP_EMPLOYERS,
    useFactory: () => {
      return new EmployeeAppEmployerRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.EMPLOYEE_APP_EMPLOYEES,
    useFactory: () => {
      return new EmployeeAppEmployeeRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.TRANSACTION_LIMIT,
    useFactory: () => {
      return new TransactionLimitRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.WALLET_ACTIVITY,
    useFactory: () => {
      return new WalletActivityRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.WALLET_EVENT_LOG,
    useFactory: () => {
      return new WalletEventLogRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.WALLET_REPORT_SUMMARY,
    useFactory: () => {
      return new WalletReportSummaryRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.POS_VENDOR,
    useFactory: () => {
      return new PosVendorRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.POS_VENDOR_SETTLEMENT_APPROVAL,
    useFactory: () => {
      return new PosVendorSettlementApprovalRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.TRANSACTION_CHARGE,
    useFactory: () => {
      return new TransactionChargeRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.SCHOOLABLE_WALLET,
    useFactory: () => {
      return new SchoolableWalletRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.APP_CARD_SCHEME,
    useFactory: () => {
      return new AppCardSchemeRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.POS_FAILED_TRANSACTION,
    useFactory: () => {
      return new PosFailedTransactionRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.FORM_PROGRESS,
    useFactory: () => {
      return new FormProgressRepository();
    },
  },
  ...SchoolablePayProviders,
  {
    provide: APP_REPOSITORIES.EMPLOYEE_APP_WEBHOOK_LOGS,
    useFactory: () => {
      return new EmployeeAppWebhookLogRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.WEBHOOK,
    useFactory: () => {
      return new WebhookRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.VIRTUAL_WALLET_BALANCE,
    useFactory: () => {
      return new VirtualWalletBalanceRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.WALLET_OVERDRAFT,
    useFactory: () => {
      return new WalletOverdraftRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.WALLET_OVERDRAFT_PROFILE,
    useFactory: () => {
      return new WalletOverdraftProfileRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.WALLET_OVERDRAFT_TRANSACTION,
    useFactory: () => {
      return new WalletOverdraftTransactionRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.WALLET_OVERDRAFT_SESSION,
    useFactory: () => {
      return new WalletOverdraftSessionRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.PAYED_POS_ONECOLLECT_BUSINESS,
    useFactory: () => {
      return new PayedOnecollectBusinessRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.PAYED_POS_ONECOLLECT_TERMINAL,
    useFactory: () => {
      return new PayedOnecollectTerminalRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.VIRTUAL_ACCOUNT_SESSION,
    useFactory: () => {
      return new VirtualAccountSessionRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.VIRTUAL_ACCOUNT_POOL,
    useFactory: () => {
      return new VirtualAccountPoolRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.VIRTUAL_ACCOUNT_PROFILE,
    useFactory: () => {
      return new VirtualAccountProfileRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.IPOS_TERMINAL,
    useFactory: () => {
      return new IposTerminalRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.IPOS_PRICE_PROFILE,
    useFactory: () => {
      return new IposPriceProfileRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_LOCATION,
    useFactory: () => {
      return new RevstackAppLocationsRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.KYC_CUSTOMER_WALLET_PROFILE,
    useFactory: () => {
      return new KycCustomerWalletProfileRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.TRANSACTION_SESSION,
    useFactory: () => {
      return new TransactionSessionRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.TAG,
    useFactory: () => {
      return new TagRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.TAGGED_ITEM,
    useFactory: () => {
      return new TaggedItemRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.LEDGER_LIEN,
    useFactory: () => {
      return new LedgerLienRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.QUEUED_POS_TRANSACTION,
    useFactory: () => {
      return new QueuedPosTransactionRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.WALLET_KYC,
    useFactory: () => {
      return new WalletKycRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.WALLET_PROFILE,
    useFactory: () => {
      return new WalletProfileRepository();
    },
  },
];
