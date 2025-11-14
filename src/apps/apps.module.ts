import { MiddlewareConsumer, Module } from '@nestjs/common';
import { LittleModule } from './little/little.module';
import { AppsController } from './apps.controller';
import { AppsService } from './apps.service';
import { AuthMiddleware } from 'src/core/middlewares/auth.middleware';
import { RevstackModule } from './revstack/revstack.module';
import { EmployeeAppModule } from './employee/employee.module';
import { SchoolablePayModule } from './schoolablepay/schoolablepay.module';
import { CustomerAppModule } from './customer/customer.module';
import { WaasModule } from './waas/waas.module';
import { PayedPosModule } from './payed-pos/payed-pos.module';
import { IposModule } from './ipos/ipos.module';
import { AfrigoModule } from './afrigo/afrigo.module';

@Module({
  imports: [
    LittleModule,
    RevstackModule,
    EmployeeAppModule,
    SchoolablePayModule,
    CustomerAppModule,
    WaasModule,
    PayedPosModule,
    IposModule,
    AfrigoModule,
  ],
  controllers: [AppsController],
  providers: [AppsService],
})
export class AppsModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('apps');
  }
}
