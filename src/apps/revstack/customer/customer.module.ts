import { Module } from '@nestjs/common';
import { RevstackCustomerController } from './customer.controller';
import { RevstackCustomerService } from './customer.service';
import { UserService } from '../../../domain/user/user.service';
import { UserModule } from '../../../domain/user/user.module';
import { PaginationService } from 'src/core/utils/pagination';
import { OrganizationMemberService } from '../../../domain/organization/members/organization-members.service';
import { OrganizationModule } from '../../../domain/organization/organization.module';
import { RevstackCustomerWalletService } from './wallets/customer-wallet.service';
import WalletModel from 'src/core/database/models/wallet.model';
import { WalletService } from '../../../domain/wallet/wallet.service';
import { WalletTransactionService } from '../../../domain/wallet/wallet-transaction/wallet-transaction.service';
import { LedgerService } from '../../../domain/ledger/ledger.service';
import { CardsModule } from '../../../domain/cards/cards.module';
import { LedgerModule } from '../../../domain/ledger/ledger.module';
import { redisService } from 'src/core/configs/redis.config';
import { BullModule } from '@nestjs/bull';
import { RevstackCustomerCardService } from './cards/customer-cards.service';
import { PosTerminalService } from '../../../domain/pos-terminal/pos-terminal.service';
import { PosTransactionService } from '../../../domain/pos-terminal/pos-transaction/pos-transaction.service';
import { SettlementService } from '../../../domain/pos-terminal/settlement/settlement.service';
import { AuthModule } from '../../../domain/auth/auth.module';
import { UtilityModule } from '../../../domain/utility/utility.module';
import { AsyncPosService } from 'src/domain/pos-terminal/async-pos/async-pos.service';

@Module({
  imports: [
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
  ],
  controllers: [RevstackCustomerController],
  providers: [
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
  ],
})
export class RevstackCustomerModule {}
