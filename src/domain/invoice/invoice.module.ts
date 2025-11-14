import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { InvoiceProviders } from './invoice.provider';
import { DatabaseModule } from 'src/core/database/database.module';
import { UserModule } from '../user/user.module';
import { InvoiceController } from './invoice.controller';
import { AuthMiddleware } from 'src/core/middlewares/auth.middleware';
import { NotificationModule } from '../notification/notification.module';

@Module({
  providers: [...InvoiceProviders],
  imports: [DatabaseModule, UserModule, NotificationModule],
  exports: [...InvoiceProviders],
  controllers: [InvoiceController],
})
export class InvoiceModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('invoice');
  }
}
