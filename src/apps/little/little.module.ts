import { MiddlewareConsumer, Module } from '@nestjs/common';
import { LittleService } from './little.service';
import { LittleController } from './little.controller';
import { LittleAppAuthMiddleware } from 'src/core/middlewares/apps/little.middleware';
import { DatabaseModule } from 'src/core/database/database.module';
import { CardsModule } from 'src/domain/cards/cards.module';
import { FamilyModule } from 'src/domain/family/family.module';
import { OrganizationModule } from 'src/domain/organization/organization.module';
import { UserModule } from 'src/domain/user/user.module';
import { WalletModule } from 'src/domain/wallet/wallet.module';
import { LittleWalletService } from './wallet/wallet.service';
import { OnboardService } from './onboard/onboard.service';
import { CardService } from './card/card.service';
import { PosTerminalModule } from 'src/domain/pos-terminal/pos-terminal.module';
import { TransactionLimitModule } from 'src/domain/transaction-limit/transaction-limit.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { NotificationModule } from 'src/domain/notification/notification.module';
import { AuthModule } from 'src/domain/auth/auth.module';
import { CacheService } from 'src/core/services/cache.service';
import { LittleNocoDbService } from './nocodb/little-nocodb.service';
import { LittleNocoDbController } from './nocodb/little-nocodb.controller';
import { CheckinCheckoutModule } from 'src/domain/checkin-checkout/checkin-checkout.module';
import { AccessLocationsModule } from 'src/domain/access-locations/access-locations.module';
import { LittleFirebase } from './little-firebase.service';
import { SchoolablePayModule } from '../schoolablepay/schoolablepay.module';

@Module({
  imports: [
    DatabaseModule,
    WalletModule,
    UserModule,
    OrganizationModule,
    CardsModule,
    FamilyModule,
    PosTerminalModule,
    TransactionLimitModule,
    EventEmitterModule.forRoot(),
    NotificationModule,
    AuthModule,
    CheckinCheckoutModule,
    AccessLocationsModule,
    SchoolablePayModule,
  ],
  providers: [
    LittleService,
    LittleWalletService,
    OnboardService,
    CardService,
    CacheService,
    LittleNocoDbService,
    LittleFirebase,
  ],
  controllers: [LittleController, LittleNocoDbController],
  exports: [LittleService, OnboardService, LittleNocoDbService, LittleWalletService],
})
export class LittleModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LittleAppAuthMiddleware).forRoutes('app/little');
  }
}
