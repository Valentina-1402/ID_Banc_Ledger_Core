import { APP_REPOSITORIES } from 'src/core/constants';
import { LittleNfcCardRepository } from './little-app-card.repo';
import { LittleAppOrganizationRepository } from './little-app-organization.repo';
import { LittleAppUserRepository } from './little-app-user.repo';
import { LittleAppWalletRepository } from './little-app-wallet.repo';
import { LittleCardPricesRepository } from './little-app-card-prices.repo';
import { LittleCardPaymentRepository } from './little-app-card-payments.repo';
import { LittleMonthlyStatementRepository } from './little-app-monthly-statement.repo';
import { LittleAppNotificationRepository } from './little-app-notification.repo';
import { LittleAppPaymentLinksRepository } from './little-app-payment-links.repo';
import { LittleCardPaymentRequestsRepository } from './little-app-card-payment-requests.repo';
import { LittleCardReplacementRequestsRepository } from './little-app-card-replacement-request.repo';
import { LittleNewCardRequestsRepository } from './little-app-new-card-request.repo';
import { LittleAppSchoolBridgeRepository } from './little-app-school-bridge.repo';

export const LittleAppProviders = [
  {
    provide: APP_REPOSITORIES.LITTLE_APP_CARD,
    useFactory: () => {
      return new LittleNfcCardRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.LITTLE_APP_ORGANIZATION,
    useFactory: () => {
      return new LittleAppOrganizationRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.LITTLE_APP_USER,
    useFactory: () => {
      return new LittleAppUserRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.LITTLE_APP_WALLET,
    useFactory: () => {
      return new LittleAppWalletRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.LITTLE_APP_CARD_PRICES,
    useFactory: () => {
      return new LittleCardPricesRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.LITTLE_APP_CARD_PAYMENTS,
    useFactory: () => {
      return new LittleCardPaymentRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.LITTLE_APP_MONTHLY_STATEMENTS,
    useFactory: () => {
      return new LittleMonthlyStatementRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.LITTLE_APP_NOTIFICATION,
    useFactory: () => {
      return new LittleAppNotificationRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.LITTLE_APP_PAYMENT_LINKS,
    useFactory: () => {
      return new LittleAppPaymentLinksRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.LITTLE_APP_CARD_PAYMENTS_REQUESTS,
    useFactory: () => {
      return new LittleCardPaymentRequestsRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.LITTLE_APP_CARD_REPLACEMENT_REQUESTS,
    useFactory: () => {
      return new LittleCardReplacementRequestsRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.LITTLE_APP_CARD_REPLACEMENT_REQUESTS,
    useFactory: () => {
      return new LittleCardReplacementRequestsRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.LITTLE_APP_NEW_CARD_REQUESTS,
    useFactory: () => {
      return new LittleNewCardRequestsRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.LITTLE_APP_SCHOOL_BRIDGE,
    useFactory: () => {
      return new LittleAppSchoolBridgeRepository();
    },
  },
];
