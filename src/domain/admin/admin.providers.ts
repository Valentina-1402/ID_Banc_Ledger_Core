import { UserAdminService } from './users/user-admin.service';
import { AdminOrganizationService } from './organizations/admin.organization.service';
import { organizationProviders } from '../organization/organization.provider';
import { UserService } from '../user/user.service';
import { AdminService } from './admin.service';
import { ConfigService } from '@nestjs/config';
import { EmailService } from '../notification/email/email.service';
import { AdminEventLogsService } from './event-logs/admin.event-logs.service';
import { AdminProductService } from './products/admin.product.service';
import { AdminAccessLocationsService } from './access-locations/admin.access-locations.service';
import { AdminCheckinCheckoutService } from './checkin-checkout/admin.checkin-checkout.service';
import { AdminUsersService } from './admin-users/admin-users.service';
import { CheckinCheckoutService } from '../checkin-checkout/checkin-checkout.service';
import { AdminInvoiceProvider } from './invoice/admin.invoice.provider';
import { EmployeeAppAdminService } from './employee/employee-app.service';
import { AdminWalletService } from './wallet/admin-wallet.service';
import { SchoolablePayAppAdminService } from './schoolable-pay/schoolable-pay-app.service';
import { CardsAdminService } from './cards/cards-admin.service';
import { AdminLittleAppService } from './little/little.service';
import { AdminFamilyService } from './family/admin-family.service';
import { AdminLittleAnalyticService } from './little/little.analytics';
import { AdminRevstackService } from './revstack/admin.revstack.service';

export const adminProviders = [
  UserAdminService,
  AdminOrganizationService,
  ...organizationProviders,
  UserService,
  AdminService,
  ConfigService,
  EmailService,
  CheckinCheckoutService,
  AdminEventLogsService,
  AdminProductService,
  AdminAccessLocationsService,
  AdminCheckinCheckoutService,
  AdminUsersService,
  ...AdminInvoiceProvider,
  EmployeeAppAdminService,
  AdminWalletService,
  SchoolablePayAppAdminService,
  CardsAdminService,
  AdminLittleAppService,
  AdminFamilyService,
  AdminLittleAnalyticService,
  AdminRevstackService,
];
