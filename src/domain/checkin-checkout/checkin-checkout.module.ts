import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { CheckinCheckoutController } from './checkin-checkout.controller';
import { AccessLocationsModule } from '../access-locations/access-locations.module';
import { CheckInCheckOutProvider } from './checkin-checkout.provider';
import { NotificationModule } from '../notification/notification.module';
import { AuthMiddleware } from 'src/core/middlewares/auth.middleware';
import { DatabaseModule } from 'src/core/database/database.module';

@Module({
  imports: [AccessLocationsModule, NotificationModule, DatabaseModule],
  exports: [...CheckInCheckOutProvider],
  providers: [...CheckInCheckOutProvider],
  controllers: [CheckinCheckoutController],
})
export class CheckinCheckoutModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('checkin-checkout');
  }
}
