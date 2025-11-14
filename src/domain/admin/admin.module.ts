import { Module } from '@nestjs/common';
import { UserModule } from '../user/user.module';
import { CreateSuperAdmin } from './super-admin.service';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { UsersAdminController } from './users/user-admin.controller';
import { AdminOrganizationController } from './organizations/admin.organization.controller';
import { adminProviders } from './admin.providers';
import { WalletModule } from '../wallet/wallet.module';
import { redisService } from 'src/core/configs/redis.config';
import { BullModule } from '@nestjs/bull';
import { AdminEventsLogsController } from './event-logs/admin.event-logs.controller';
import { NotificationModule } from '../notification/notification.module';
import { AdminProductController } from './products/admin.product.controller';
import { DatabaseModule } from 'src/core/database/database.module';
import { AdminAccessLocationsController } from './access-locations/admin.access-locations.controller';
import { AdminCheckinCheckoutController } from './checkin-checkout/admin.checkin-checkout.controller';
import { AdminUsersController } from './admin-users/admin-users.controller';
import { PosTerminalController } from './pos-terminal/pos-terminal.controller';
import { PosTerminalModule } from '../pos-terminal/pos-terminal.module';
import { AdminInvoiceController } from './invoice/admin.invoice.controller';
import { EmployeeAppAdminController } from './employee/employee-app.controller';
import { AdminWalletController } from './wallet/admin-wallet.controller';
import { TransactionLimitModule } from '../transaction-limit/transaction-limit.module';
import { LittleModule } from 'src/apps/little/little.module';
import { SchoolablePayModule } from 'src/apps/schoolablepay/schoolablepay.module';
import { SchoolablePayAppAdminController } from './schoolable-pay/schoolable-pay-app.controller';
import { CardsAdminController } from './cards/cards-admin.controllers';
import { CardsModule } from '../cards/cards.module';
import { AdminFamilyController } from './family/admin-family.controller';
import { AdminLittleAppController } from './little/little.controller';
import { AccessLocationsModule } from '../access-locations/access-locations.module';
// import { PayedPosModule } from 'src/apps/payed-pos/payed-pos.module';
import { IposModule } from 'src/apps/ipos/ipos.module';
import { LedgerModule } from '../ledger/ledger.module';
import { AdminRevstackController } from './revstack/admin.revstack.controller';
import { PayrollModule } from '../payroll/payroll.module';
import { SystemAnalyticsService } from './system-analytics/system-analytics.service';
import { SystemAnalyticsController } from './system-analytics/system-analytics.controller';
import { WalletKycModule } from '../wallet/wallet-kyc/wallet-kyc.module';

@Module({
  imports: [
    UserModule,
    WalletModule,
    BullModule.registerQueue({
      name: 'ledger-queue',
      redis: redisService,
    }),
    NotificationModule,
    DatabaseModule,
    PosTerminalModule,
    TransactionLimitModule,
    LittleModule,
    SchoolablePayModule,
    CardsModule,
    AccessLocationsModule,
    // PayedPosModule,
    IposModule,
    LedgerModule,
    PayrollModule,
    WalletKycModule,
  ],
  providers: [CreateSuperAdmin, AdminService, ...adminProviders, SystemAnalyticsService],
  controllers: [
    AdminController,
    UsersAdminController,
    AdminOrganizationController,
    AdminEventsLogsController,
    AdminProductController,
    AdminAccessLocationsController,
    AdminCheckinCheckoutController,
    AdminUsersController,
    PosTerminalController,
    AdminInvoiceController,
    EmployeeAppAdminController,
    AdminWalletController,
    SchoolablePayAppAdminController,
    CardsAdminController,
    AdminFamilyController,
    AdminLittleAppController,
    AdminRevstackController,
    SystemAnalyticsController,
  ],
})
export class AdminModule {}
