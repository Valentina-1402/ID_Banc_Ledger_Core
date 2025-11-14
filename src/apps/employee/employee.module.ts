import { MiddlewareConsumer, Module, RequestMethod, forwardRef } from '@nestjs/common';
import { DatabaseModule } from 'src/core/database/database.module';
import { WalletModule } from 'src/domain/wallet/wallet.module';
import { EmployeeAppAuthMiddleware } from 'src/core/middlewares/apps/employee.middleware';
import { EmployeeAppController } from './employee.controller';
import { EmployeeAppService } from './employee.service';
import { SmsService } from 'src/domain/notification/sms/sms.service';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import { EmployeeAppWalletService } from './wallet/employee.wallet.service';
import { UserService } from 'src/domain/user/user.service';
import { OtpService } from 'src/domain/notification/otp/otp.service';
import { EmailService } from 'src/domain/notification/email/email.service';
import { PaginationService } from 'src/core/utils/pagination';
import { TransactionLimitModule } from 'src/domain/transaction-limit/transaction-limit.module';
import { NfcCardsService } from 'src/domain/cards/nfc.service';
import { NotificationModule } from 'src/domain/notification/notification.module';
import { OrganizationService } from 'src/domain/organization/organization.service';
import { IbsOrganizationController } from './ibs/organization/organization.controller';
import { IbsUserController } from './ibs/user/user.controller';
import { IbsOrganizationService } from './ibs/organization/organization.service';
import { IbsUserService } from './ibs/user/user.service';
import { IbsAuthService } from './ibs/auth/auth.service';
import { IbsAuthController } from './ibs/auth/auth.controller';
import { AuthService } from 'src/domain/auth/auth.service';
import { ApiKeyService } from 'src/domain/api-key/api-key.service';
import { AuthenticatorService } from 'src/domain/auth/authenticator/authenticator.service';
import { IbsUserDeviceService } from './ibs/device/device.service';
import { RoleBasedAccessControlService } from './ibs/rbac/rbac.service';
import { RbacController } from './ibs/rbac/rbac.controller';
import { IbsWalletService } from './ibs/wallet/wallet.service';
import { WalletController } from 'src/domain/wallet/wallet.controller';
import { IbsWalletController } from './ibs/wallet/wallet.controller';
import { StatementService } from 'src/domain/statement/statement.service';
import { IbsAuditController } from './ibs/audit/audit.controller';
import { IbsAuditService } from './ibs/audit/audit.service';

@Module({
  imports: [
    DatabaseModule,
    forwardRef(() => WalletModule),
    TransactionLimitModule,
    NotificationModule,
  ],
  providers: [
    EmployeeAppService,
    SmsService,
    SupabaseFileUploadService,
    EmployeeAppWalletService,
    UserService,
    OtpService,
    EmailService,
    IbsOrganizationService,
    IbsUserService,
    IbsAuthService,
    AuthService,
    ApiKeyService,
    AuthenticatorService,
    // PayedService,
    PaginationService,
    NfcCardsService,
    OrganizationService,
    IbsUserDeviceService,
    OrganizationService,
    RoleBasedAccessControlService,
    IbsWalletService,
    StatementService,
    IbsAuditService
  ],
  exports: [EmployeeAppService],
  controllers: [EmployeeAppController, IbsOrganizationController, IbsUserController, IbsAuthController, RbacController, IbsWalletController, IbsAuditController],
})
export class EmployeeAppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(EmployeeAppAuthMiddleware).exclude(
      {
        path: 'app/employee/ibs/auth/register',
        method: RequestMethod.POST,
      },
      {
        path: 'app/employee/ibs/two-factor-auth/register',
        method: RequestMethod.POST,
      },
      {
        path: 'app/employee/ibs/two-factor-auth/verify',
        method: RequestMethod.POST,
      },
      {
        path: 'app/employee/ibs/auth/otp/verify',
        method: RequestMethod.POST,
      },
      {
        path: 'app/employee/ibs/auth/otp/resend-email-otp',
        method: RequestMethod.POST,
      },
      {
        path: 'app/employee/ibs/auth/login',
        method: RequestMethod.POST,
      },
      {
        path: 'app/employee/ibs/auth/forgot-password',
        method: RequestMethod.POST,
      },
      {
        path: 'app/employee/ibs/auth/reset-password',
        method: RequestMethod.POST,
      },
      {
        path: 'app/employee/ibs/members/invite/accept/:token',
        method: RequestMethod.PATCH,
      },
      {
        path: 'app/employee/ibs/members/invite/reject/:token',
        method: RequestMethod.PATCH,
      },
      {
        path: 'app/employee/ibs/organization-member/complete-invite/:memberId',
        method: RequestMethod.POST,
      },
      {
        path: 'app/employee/ibs/auth/otp/verify-device',
        method: RequestMethod.PATCH,
      },
      {
        path: 'app/employee/ibs/devices/:ibsOrgId',
        method: RequestMethod.GET,
      },
      ).forRoutes('app/employee');
  }
}
