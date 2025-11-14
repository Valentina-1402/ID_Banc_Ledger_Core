import { JwtService } from '@nestjs/jwt';
import { OrganizationService } from '../organization/organization.service';
import { UserService } from '../user/user.service';
import { AccessLocationsService } from './access-locations.service';
import { ApiKeyService } from '../api-key/api-key.service';

export const accessLocationProvider = [
  UserService,
  JwtService,
  ApiKeyService,
  OrganizationService,
  AccessLocationsService,
];
