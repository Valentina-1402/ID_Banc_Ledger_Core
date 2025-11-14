import { APP_REPOSITORIES } from 'src/core/constants';
import { CustomerAppCustomerRepository } from './customer-app-customer.repo';
import { CustomerAppWalletRepository } from './customer-app-wallet.repo';
import { RevstackCustomerRepository } from '../revstack/customer/customer.repo';

export const CustomerAppProviders = [
  {
    provide: APP_REPOSITORIES.CUSTOMER_APP_CUSTOMERS,
    useFactory: () => {
      return new CustomerAppCustomerRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.CUSTOMER_APP_WALLETS,
    useFactory: () => {
      return new CustomerAppWalletRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.REVSTACK_APP_CUSTOMER,
    useFactory: () => {
      return new RevstackCustomerRepository();
    },
  },
];
