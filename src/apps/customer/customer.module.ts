import { MiddlewareConsumer, Module } from '@nestjs/common';
import { CustomerAppService } from './customer.service';
import { CustomerAppController } from './customer.controller';
import { CustomerAppAuthMiddleware } from 'src/core/middlewares/apps/customer.middleware';
import { CustomerAppCardsService } from './cards/cards.service';
import { customerAppProviders } from './customer.provider';
import { WalletModule } from 'src/domain/wallet/wallet.module';
import { InvoiceModule } from 'src/domain/invoice/invoice.module';
import { NotificationModule } from 'src/domain/notification/notification.module';

@Module({
  imports: [WalletModule, InvoiceModule, NotificationModule],
  exports: [
    ...customerAppProviders],
  providers: [
    ...customerAppProviders,
  ],
  controllers: [CustomerAppController],
})
export class CustomerAppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CustomerAppAuthMiddleware).forRoutes('app/customer');
  }
}
