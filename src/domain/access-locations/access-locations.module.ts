import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AccessLocationsController } from './access-locations.controller';
import { OrganizationModule } from '../organization/organization.module';
import { accessLocationProvider } from './access-location.provider';
import { AuthMiddleware } from 'src/core/middlewares/auth.middleware';

@Module({
  imports: [OrganizationModule],
  controllers: [AccessLocationsController],
  providers: [...accessLocationProvider],
  exports: [...accessLocationProvider],
})
export class AccessLocationsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('access-location');
  }
}
