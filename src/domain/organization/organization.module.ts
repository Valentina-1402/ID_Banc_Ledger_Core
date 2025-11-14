import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { OrganizationController } from './organization.controller';
import { UserModule } from '../user/user.module';
import { organizationProviders } from './organization.provider';
// import { VerificationModule } from '../verification/verification.module';
import { AuthMiddleware } from '../../core/middlewares/auth.middleware';
import { NotificationModule } from '../notification/notification.module';
import { OrganizationMemberController } from './members/organization-member.controller';
@Module({
  imports: [UserModule, NotificationModule],
  providers: [...organizationProviders],
  exports: [...organizationProviders],
  controllers: [OrganizationController, OrganizationMemberController],
})
export class OrganizationModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('organization');
  }
}
