import { UserService } from 'src/domain/user/user.service';
import { SchoolablePayInvoiceService } from './invoices/invoice.service';
import { SchoolablePayProductService } from './products/products.service';
import { SchoolablePayService } from './schoolablepay.service';
import { SchoolablePaySemesterService } from './semesters/semesters.service';
import { AppsService } from '../apps.service';
import { SchoolablePayK12Service } from './k12/schoolablepay-k12.service';
import { FamilyService } from 'src/domain/family/family.service';
import { SchoolablePayWalletService } from './wallet/wallet.service';
import { AuthService } from 'src/domain/auth/auth.service';
import { SmsService } from 'src/domain/notification/sms/sms.service';
import { SchoolablePayFamilyService } from './family/schoolablepay-family.service';
import { AuthenticatorService } from 'src/domain/auth/authenticator/authenticator.service';
import { SchoolablePaySchoolGroupService } from './school-groups/schoolablepay-groups.service';
import { SchoolablePayPaymentLinkService } from './payment-links/payment-links.service';
import { SchoolableAccessLocationsService } from './access-locations/schoolable-access-locations.service';
import { AccessLocationsService } from 'src/domain/access-locations/access-locations.service';

export const SchoolablePayProviders = [
  UserService,
  SchoolablePayService,
  SchoolablePayProductService,
  SchoolablePaySemesterService,
  SchoolablePayInvoiceService,
  SchoolablePayK12Service,
  AppsService,
  FamilyService,
  SchoolablePayWalletService,
  AuthService,
  SmsService,
  SchoolablePayFamilyService,
  AuthenticatorService,
  SchoolablePaySchoolGroupService,
  SchoolablePayPaymentLinkService,
  SchoolableAccessLocationsService,
  AccessLocationsService,
];
