import { MiddlewareConsumer, Module, forwardRef } from '@nestjs/common';
import { PosTerminalService } from './pos-terminal.service';
import { PosTerminalController } from './pos-terminal.controller';
import { WalletModule } from '../wallet/wallet.module';
import { CallbacksController } from './callbacks/callbacks.controller';
import { UtilityModule } from '../utility/utility.module';
import { PosMiddleware } from 'src/core/middlewares/pos.middleware';
import { SettlementService } from './settlement/settlement.service';
import { PosTransactionService } from './pos-transaction/pos-transaction.service';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { TransactionLimitModule } from '../transaction-limit/transaction-limit.module';
import { CardsModule } from '../cards/cards.module';
import { CacheService } from 'src/core/services/cache.service';
import { IposUtilService } from './ipos/ipos-util.service';
import { IposService } from './ipos/ipos.service';
import { NotificationModule } from '../notification/notification.module';
import { WalletProvidersModule } from '../wallet/wallet-providers/wallet-providers.module';
import { AsyncPosService } from './async-pos/async-pos.service';
import { LedgerModule } from '../ledger/ledger.module';

@Module({
  imports: [
    forwardRef(() => WalletModule),
    UtilityModule,
    AuthModule,
    UserModule,
    TransactionLimitModule,
    CardsModule,
    NotificationModule,
    forwardRef(() => WalletProvidersModule),
    LedgerModule,
  ],
  providers: [
    PosTerminalService,
    SettlementService,
    PosTransactionService,
    CacheService,
    IposService,
    IposUtilService,
    AsyncPosService,
  ],
  controllers: [PosTerminalController, CallbacksController],
  exports: [PosTerminalService, SettlementService, PosTransactionService, IposService, IposUtilService, AsyncPosService,],
})
export class PosTerminalModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(PosMiddleware).forRoutes('pos-terminal');
  }
}
