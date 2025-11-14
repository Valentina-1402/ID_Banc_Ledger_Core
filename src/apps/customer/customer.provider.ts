import { CardsService } from 'src/domain/cards/cards.service';
import { NfcCardsService } from 'src/domain/cards/nfc.service';
import { TransactionLimitService } from 'src/domain/transaction-limit/transaction-limit.service';
import { UserService } from 'src/domain/user/user.service';
import { CustomerAppWalletService } from './wallet/wallet.service';
import { CustomerAppCardsService } from './cards/cards.service';
import { CustomerAppInvoiceService } from './invoice/invoice.service';
import { RevstackNotificationService } from '../revstack/notification/revstack-notification.service';
import { CustomerAppService } from './customer.service';

export const customerAppProviders = [
  TransactionLimitService,
  CardsService,
  UserService,
  NfcCardsService,
  CustomerAppWalletService,
  CustomerAppCardsService,
  CustomerAppInvoiceService,
  RevstackNotificationService,
  CustomerAppService,
  CustomerAppCardsService,
];
