import { MiddlewareConsumer, Module } from '@nestjs/common';
import { AuthMiddleware } from '../../core/middlewares/auth.middleware';
// import { BusinessAuthMiddleware } from '../../core/middlewares/business.middleware';
import { FormProgressController } from './form-progress.controller';
import { FormProgressService } from './form-progress.service';

@Module({
  controllers: [FormProgressController],
  providers: [FormProgressService],
})
export class FormProgressModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('form-progress');
    // consumer.apply(BusinessAuthMiddleware).forRoutes('form-progress');
  }
}
