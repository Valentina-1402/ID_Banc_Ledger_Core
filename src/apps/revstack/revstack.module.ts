import {
  MiddlewareConsumer,
  Module,
  RequestMethod,
  forwardRef,
} from '@nestjs/common';
import { RevstackController } from './revstack.controller';
import { RevstackAuthService } from './auth/auth.service';
import { RevstackUserService } from './user/user.service';
import { RevstackOrganizationService } from './organization/organization.service';
import { UserModule } from 'src/domain/user/user.module';
import { OrganizationModule } from 'src/domain/organization/organization.module';
import { AuthModule } from 'src/domain/auth/auth.module';
import { DatabaseModule } from 'src/core/database/database.module';
import { NotificationModule } from 'src/domain/notification/notification.module';
import { RevstackAppAuthMiddleware } from 'src/core/middlewares/apps/revstack.middleware';
import { RevstackWalletService } from './wallet/wallet.service';
import { WalletModule } from 'src/domain/wallet/wallet.module';
import { RevstackCustomerController } from './customer/customer.controller';
import {
  revstackCustomerImports,
  revstackCustomerProviders,
} from './customer/customer-providers';
import { RevstackVendorsController } from './vendors/vendors.controller';
import { revstackVendorsProviders } from './vendors/providers';
import {
  RevstackOrganizationController,
  RevstackOrganizationInviteController,
} from './organization/organization.controller';
import { RevstackInvoiceController } from './invoices/invoice.controller';
import { RevstackInvoiceService } from './invoices/invoice.service';
import { InvoiceModule } from 'src/domain/invoice/invoice.module';
import { RevstackAppPaymentService } from './invoices/payment.service';
import { RevstackAppProductController } from './products/products.controller';
import { RevstackProductService } from './products/products.service';
import { JwtModule } from '@nestjs/jwt';
import { jwtConstants } from 'src/domain/auth/constants';
import { RevstackOrganizationMembersService } from './organization/teams/organization-members.service';
import { TransactionLimitModule } from 'src/domain/transaction-limit/transaction-limit.module';
import { RevstackCustomerGroupController } from './customer/customer-groups.controller';
import { RevstackInvoiceItemService } from './invoices/invoice-items.service';
import { RevstackDiscountsTaxesController } from './invoices/discounts-taxes.controller';
import { RevstackPosService } from './pos/pos.service';
import { AppsService } from '../apps.service';
import { CacheService } from 'src/core/services/cache.service';
import { RevstackNotificationService } from './notification/revstack-notification.service';
import { RevstackService } from './revstack.service';
import { RevstackLocationsController } from './locations/locations.controller';
import { RevstackLocationService } from './locations/locations.service';
import { RevstackPublicCustomerController } from './customer/public/customer-pb.controller';
import { RevstackPublicCustomerService } from './customer/public/customer-pb.service';
import { AuthenticatorService } from 'src/domain/auth/authenticator/authenticator.service';
import { CustomerAppModule } from '../customer/customer.module';
import { PosTerminalModule } from 'src/domain/pos-terminal/pos-terminal.module';
import { WalletKycModule } from 'src/domain/wallet/wallet-kyc/wallet-kyc.module';

@Module({
  imports: [
    DatabaseModule,
    UserModule,
    OrganizationModule,
    forwardRef(() => WalletModule),
    WalletKycModule,
    TransactionLimitModule,
    AuthModule,
    NotificationModule,
    ...revstackCustomerImports,
    InvoiceModule,
    JwtModule.register({
      secret: jwtConstants.secret, // TODO: put this in env file
      signOptions: { expiresIn: '7d' },
    }),
    CustomerAppModule,
    PosTerminalModule
  ],
  controllers: [
    RevstackController,
    RevstackCustomerController,
    RevstackVendorsController,
    RevstackOrganizationController,
    RevstackInvoiceController,
    RevstackAppProductController,
    RevstackCustomerGroupController,
    RevstackDiscountsTaxesController,
    RevstackOrganizationInviteController,
    RevstackLocationsController,
    RevstackPublicCustomerController,
  ],
  providers: [
    RevstackAuthService,
    RevstackUserService,
    RevstackOrganizationService,
    RevstackWalletService,
    ...revstackCustomerProviders,
    ...revstackVendorsProviders,
    RevstackInvoiceService,
    RevstackAppPaymentService,
    RevstackProductService,
    RevstackOrganizationMembersService,
    RevstackInvoiceItemService,
    RevstackPosService,
    AuthenticatorService,
    AppsService,
    CacheService,
    RevstackNotificationService,
    RevstackService,
    RevstackLocationService,
    RevstackPublicCustomerService,
    AuthenticatorService,
  ],
  exports: [
    RevstackUserService,
    RevstackOrganizationService,
    RevstackOrganizationMembersService,
    RevstackWalletService,
    RevstackNotificationService,
  ],
})
export class RevstackModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(RevstackAppAuthMiddleware)
      .exclude(
        {
          path: 'app/revstack/auth/login',
          method: RequestMethod.POST,
        },
        {
          path: 'app/revstack/auth/register',
          method: RequestMethod.POST,
        },
        {
          path: '/app/revstack/auth/forgot-password',
          method: RequestMethod.ALL,
        },
        {
          path: '/app/revstack/auth/reset-password',
          method: RequestMethod.ALL,
        },
        {
          path: '/app/revstack/otp/resend-email-otp',
          method: RequestMethod.ALL,
        },
        {
          path: 'app/revstack/otp/send-phone-otp',
          method: RequestMethod.ALL,
        },
        {
          path: '/app/revstack/otp/verify-otp',
          method: RequestMethod.ALL,
        },
      )
      .forRoutes('app/revstack');
  }
}
