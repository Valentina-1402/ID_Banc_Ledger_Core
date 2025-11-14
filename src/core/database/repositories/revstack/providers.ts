import { APP_REPOSITORIES } from 'src/core/constants';
import { RevstackAppUserRepository } from './revstack-app-user.repo';
import { RevstackAppOrganizationRepository } from './revstack-app-organization.repo';
import { RevstackAppWalletRepository } from './revstack-app-wallet.repo';
import { RevStackAppInvoicesRepository } from './revstack-app-invoices.repo';
import RevstackAppOrdersRepository from './revstack-app-orders.repo';
import { RevstackAppVirtualBalanceAggregationRepository } from './revstack-app-virtual-balance-aggregation';
import RevstackAppBusinessBankAccountRepository from './revstack-app-business-accounts.repo';

export const RevstackAppProviders = [
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_USER,
    useFactory: () => {
      return new RevstackAppUserRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_ORGANIZATION,
    useFactory: () => {
      return new RevstackAppOrganizationRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_WALLET,
    useFactory: () => {
      return new RevstackAppWalletRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_ORDERS,
    useFactory: () => {
      return new RevstackAppOrdersRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_INVOICE,
    useFactory: () => {
      return new RevStackAppInvoicesRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_VIRTUAL_BALANCE_AGGREGATION,
    useFactory: () => {
      return new RevstackAppVirtualBalanceAggregationRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_BUSINESS_BANK_ACCOUNT,
    useFactory: () => {
      return new RevstackAppBusinessBankAccountRepository();
    },
  },
];
