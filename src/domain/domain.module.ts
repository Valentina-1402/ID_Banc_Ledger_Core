import { MiddlewareConsumer, Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { LedgerModule } from './ledger/ledger.module';
import { NotificationModule } from './notification/notification.module';
import { WalletProvidersModule } from './wallet/wallet-providers/wallet-providers.module';
import { WalletModule } from './wallet/wallet.module';
import { ApiKeyModule } from './api-key/api-key.module';
import { OrganizationModule } from './organization/organization.module';
import { AdminModule } from './admin/admin.module';
import {
  AdminAuthMiddleware,
  SuperAdminAuthMiddleware,
} from '../core/middlewares/admin.middleware';
import { KycServiceModule } from './kyc-service/kyc-service.module';
import { ProductModule } from './product/product.module';
import { PosTerminalModule } from './pos-terminal/pos-terminal.module';
import { AccessLocationsModule } from './access-locations/access-locations.module';
import { CheckinCheckoutModule } from './checkin-checkout/checkin-checkout.module';
import { CardsModule } from './cards/cards.module';
import { UtilityModule } from './utility/utility.module';
import { FamilyModule } from './family/family.module';
import { AuditLogModule } from './audit-log/audit-log.module';
import { InvoiceModule } from './invoice/invoice.module';
import { GroupModule } from './group/group.module';
import { PayrollModule } from './payroll/payroll.module';
import { TransactionLimitModule } from './transaction-limit/transaction-limit.module';
import { StatementModule } from './statement/statement.module';
import { FormProgressModule } from './form-progress/form-progress.moduel';
import { IdCardModule } from './id-card/id-card.module';
import { DataExportsModule } from './exports/exports.module';

@Module({
  imports: [
    UserModule,
    AuthModule,
    LedgerModule,
    NotificationModule,
    WalletProvidersModule,
    WalletModule,
    ApiKeyModule,
    OrganizationModule,
    AdminModule,
    KycServiceModule,
    ProductModule,
    PosTerminalModule,
    AccessLocationsModule,
    CheckinCheckoutModule,
    CardsModule,
    FamilyModule,
    AuditLogModule,
    UtilityModule,
    InvoiceModule,
    GroupModule,
    PayrollModule,
    TransactionLimitModule,
    StatementModule,
    FormProgressModule,
    IdCardModule,
    DataExportsModule,
  ],
  exports: [WalletProvidersModule, WalletModule],
  controllers: [],
})
export class DomainModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AdminAuthMiddleware).forRoutes('admin');
    consumer.apply(SuperAdminAuthMiddleware).forRoutes('super-admin');
  }
}
