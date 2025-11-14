import { Module, forwardRef } from '@nestjs/common';
import { PayedPosService } from './payed-pos.service';
import { PayedPosController } from './payed-pos.controller';
import { DatabaseModule } from 'src/core/database/database.module';
import { CardsModule } from 'src/domain/cards/cards.module';
import { UserModule } from 'src/domain/user/user.module';
import { WalletModule } from 'src/domain/wallet/wallet.module';
import { TransactionLimitModule } from 'src/domain/transaction-limit/transaction-limit.module';
import { NotificationModule } from 'src/domain/notification/notification.module';
import { OrganizationService } from 'src/domain/organization/organization.service';
import { ApiKeyService } from 'src/domain/api-key/api-key.service';
import { RevstackModule } from '../revstack/revstack.module';
import { PosTerminalModule } from 'src/domain/pos-terminal/pos-terminal.module';
import { LedgerModule } from 'src/domain/ledger/ledger.module';

@Module({
  imports: [
    DatabaseModule,
    // WalletModule,
    forwardRef(() => WalletModule),
    UserModule,
    CardsModule,
    TransactionLimitModule,
    NotificationModule,
    RevstackModule,
    // forwardRef(() => RevstackModule),
    PosTerminalModule,
    LedgerModule,
  ],
  providers: [PayedPosService, OrganizationService, ApiKeyService],
  controllers: [PayedPosController],
  exports: [PayedPosService],
})
export class PayedPosModule {}
