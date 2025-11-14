import { OrganizationService } from './organization.service';
import { OrganizationMemberService } from './members/organization-members.service';
// import { APP_REPOSITORIES } from '../../core/constants';
// import OrganizationModel from '../../core/database/models/organization.model';
// import ApiKeyModel from '../../core/database/models/api-key.model';
// import OrganizationMemberModel from '../../core/database/models/organization-member.model';
import { JwtService } from '@nestjs/jwt';
import { EmailService } from '../notification/email/email.service';
import { ConfigService } from '@nestjs/config';
import { ApiKeyService } from '../api-key/api-key.service';

export const organizationProviders = [
  OrganizationService,
  OrganizationMemberService,
  ApiKeyService,
  JwtService,
  EmailService,
  ConfigService,
  // {
  //   provide: APP_REPOSITORIES.ORGANIZATION,
  //   useValue: OrganizationModel,
  // },

  // {
  //   provide: APP_REPOSITORIES.ORGANIZATION_MEMBERS,
  //   useValue: OrganizationMemberModel,
  // },

  // {
  //   provide: APP_REPOSITORIES.API_KEY,
  //   useValue: ApiKeyModel,
  // },
];
