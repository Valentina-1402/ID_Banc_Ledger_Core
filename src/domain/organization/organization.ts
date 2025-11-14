import OrganizationModel from '../../core/database/models/organization.model';
import UserModel from '../../core/database/models/user.model';
import { OrganizationResponse } from '../../core/http/responses/models/organization.response';
import {
  CreateOrganizationDto,
  UpdateOrganizationDto,
  VerifyOrganizationDto,
} from './dto/organization.dto';

export interface IOrganizationService {
  createOrganization(
    params: CreateOrganizationDto,
    ownerId: UserModel['id'],
  ): Promise<OrganizationResponse>;

  setOrganization(
    organizationId: string,
    ownerId: string,
  ): Promise<{
    businessToken: string;
  }>;

  findByOwner(ownerId: string): Promise<OrganizationResponse[]>;

  findById(organizationId: string): Promise<OrganizationResponse | undefined>;
  findByEmail(email: string): Promise<OrganizationResponse | undefined>;

  updateOrganization(
    params: UpdateOrganizationDto,
    organizationId: OrganizationModel['id'],
    ownerId: OrganizationModel['ownerId'],
  ): Promise<OrganizationResponse>;

  findOneOrganization(
    organizationId: OrganizationModel['id'],
    ownerId: OrganizationModel['ownerId'],
  ): Promise<OrganizationResponse>;

  deleteAnOrganization(
    organizationId: OrganizationModel['id'],
    ownerId: OrganizationModel['ownerId'],
  ): Promise<boolean>;

  verifyOrganization(
    params: VerifyOrganizationDto,
    organizationId: OrganizationModel['id'],
    ownerId: OrganizationModel['ownerId'],
  ): Promise<OrganizationModel | null>;
}
