import { MiddlewareConsumer, Module } from '@nestjs/common';
import { SchoolablePayMiddleware } from 'src/core/middlewares/apps/schoolablepay.middleware';
import { SchoolablePayController } from './schoolablepay.controller';
import { DatabaseModule } from 'src/core/database/database.module';
import { SchoolablePayProductController } from './products/products.controller';
import { SchoolablePaySemesterController } from './semesters/semesters.controller';
import { SchoolablePayInvoiceController } from './invoices/invoice.controller';
import { WalletModule } from 'src/domain/wallet/wallet.module';
import { OrganizationModule } from 'src/domain/organization/organization.module';
import { SchoolablePayProviders } from './schoolablepay.providers';
import { NotificationModule } from 'src/domain/notification/notification.module';
import { TransactionLimitModule } from 'src/domain/transaction-limit/transaction-limit.module';
import { BullModule } from '@nestjs/bull';
import { redisService } from 'src/core/configs/redis.config';
import { LedgerModule } from 'src/domain/ledger/ledger.module';
import { UtilityModule } from 'src/domain/utility/utility.module';
import { InvoiceModule } from 'src/domain/invoice/invoice.module';
import { SchoolablePayK12Controller } from './k12/schoolablepay-k12.controller';
import { SchoolablePayWalletController } from './wallet/wallet.controller';
import { SchoolablePayFamilyController } from './family/schoolablepay-family.controller';
import { SchoolablePaySchoolGroupController } from './school-groups/schoolablepay-groups.controller';
import { SchoolablePayPaymentLinkController } from './payment-links/payment-links.controller';
import { SchoolablePayAccessLocationsController } from './access-locations/schoolable-access-locations.controller';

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
    DatabaseModule,
    WalletModule,
    OrganizationModule,
    NotificationModule,
    TransactionLimitModule,
    LedgerModule,
    UtilityModule,
    InvoiceModule,
  ],
  providers: [...SchoolablePayProviders],
  exports: [...SchoolablePayProviders],
  controllers: [
    SchoolablePayController,
    SchoolablePayProductController,
    SchoolablePaySemesterController,
    SchoolablePayInvoiceController,
    SchoolablePayK12Controller,
    SchoolablePayWalletController,
    SchoolablePayFamilyController,
    SchoolablePaySchoolGroupController,
    SchoolablePayPaymentLinkController,
    SchoolablePayAccessLocationsController,
  ],
})
export class SchoolablePayModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(SchoolablePayMiddleware).forRoutes('app/schoolablepay');
    consumer
      .apply(SchoolablePayMiddleware)
      .forRoutes('app/schoolablepay/products');
  }
}
