import { Module, forwardRef } from '@nestjs/common';
import { DatabaseModule } from 'src/core/database/database.module';
import { CardsModule } from 'src/domain/cards/cards.module';
import { UserModule } from 'src/domain/user/user.module';
import { WalletModule } from 'src/domain/wallet/wallet.module';
import { TransactionLimitModule } from 'src/domain/transaction-limit/transaction-limit.module';
import { NotificationModule } from 'src/domain/notification/notification.module';
import { PosTerminalModule } from 'src/domain/pos-terminal/pos-terminal.module';
import { IposController } from './ipos.controller';

@Module({
  imports: [
    DatabaseModule,
    UserModule,
    forwardRef(() => CardsModule),
    TransactionLimitModule,
    forwardRef(() => PosTerminalModule),
    forwardRef(() => WalletModule),
  ],
  providers: [],
  controllers: [IposController],
  exports: [],
})
export class IposModule {}
