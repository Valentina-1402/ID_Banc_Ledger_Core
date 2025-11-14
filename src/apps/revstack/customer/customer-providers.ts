import { PaginationService } from 'src/core/utils/pagination';
import { LedgerService } from 'src/domain/ledger/ledger.service';
import { OrganizationMemberService } from 'src/domain/organization/members/organization-members.service';
import { PosTerminalService } from 'src/domain/pos-terminal/pos-terminal.service';
import { PosTransactionService } from 'src/domain/pos-terminal/pos-transaction/pos-transaction.service';
import { SettlementService } from 'src/domain/pos-terminal/settlement/settlement.service';
import { UserService } from 'src/domain/user/user.service';
import { WalletTransactionService } from 'src/domain/wallet/wallet-transaction/wallet-transaction.service';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { RevstackCustomerCardService } from './cards/customer-cards.service';
import { RevstackCustomerService } from './customer.service';
import { RevstackCustomerWalletService } from './wallets/customer-wallet.service';
import { BullModule } from '@nestjs/bull';
import { redisService } from 'src/core/configs/redis.config';
import WalletModel from 'src/core/database/models/wallet.model';
import { AuthModule } from 'src/domain/auth/auth.module';
import { CardsModule } from 'src/domain/cards/cards.module';
import { LedgerModule } from 'src/domain/ledger/ledger.module';
import { OrganizationModule } from 'src/domain/organization/organization.module';
import { UserModule } from 'src/domain/user/user.module';
import { UtilityModule } from 'src/domain/utility/utility.module';

export const revstackCustomerProviders = [
  RevstackCustomerService,
  UserService,
  PaginationService,
  OrganizationMemberService,
  WalletService,
  LedgerService,
  WalletTransactionService,
  RevstackCustomerWalletService,
  RevstackCustomerCardService,
  PosTerminalService,
  PosTransactionService,
  SettlementService,
];

export const revstackCustomerImports = [
  BullModule.registerQueue({
    name: 'ledger-report',
    redis: redisService,
  }),
  BullModule.registerQueue({
    name: 'payed-queue',
    redis: redisService,
  }),
  UserModule,
  OrganizationModule,
  WalletModel,
  CardsModule,
  LedgerModule,
  OrganizationModule,
  AuthModule,
  UtilityModule,
];
