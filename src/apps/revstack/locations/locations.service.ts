import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import RevstackAppLocationsRepository from 'src/core/database/repositories/revstack/revstack-app-locations.repo';
import { RevstackOrganizationService } from '../organization/organization.service';
import { CreateRevstackLocationDto } from './dtos/create.dto';
import { UpdateRevstackLocationDto } from './dtos/update.dto';
import { HttpResourceQuery, PaginationQueryDto } from 'src/core/utils/paginator/query-dto';
import { Op } from 'sequelize';
import { RevstackAppWalletRepository } from 'src/core/database/repositories/revstack/revstack-app-wallet.repo';

@Injectable()
export class RevstackLocationService {
  constructor(
    @Inject(APP_REPOSITORIES.REVSTACK_APP_LOCATION)
    private readonly locationRepository: RevstackAppLocationsRepository,
    private readonly revstackOrgService: RevstackOrganizationService,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_WALLET)
    private readonly revstackWalletRepo: RevstackAppWalletRepository,
  ) {}

  async createLocation(
    organizationId: string,
    data: CreateRevstackLocationDto,
  ) {
    const { ...locationData } = data;

    const organization = await this.revstackOrgService.findRevstackOrgById(
      organizationId,
    );

    if (!organization) {
      throw new Error('Organization not found');
    }
    // check existing location
    const existingLocation = await this.locationRepository.findOne({
      where: {
        parentOrganizationId: organizationId,
        [Op.or]: [
          {
            name: locationData.name.trim(),
          },
          { email: locationData.email.trim() },
          { phone: locationData.phone.trim() },
        ],
      },
    });

    if (existingLocation) {
      throw new BadRequestException(
        'Location with details provided already exists',
      );
    }

    const locationOrganization =
      await this.revstackOrgService.onboardOrganization({
        address: locationData.address || '',
        branches: organization.branches,
        documents: organization.documents,
        directors: organization.directors,
        email: locationData.email,
        name: locationData.name,
        parentOrganization: organizationId,
        phoneNumber: locationData.phone,
        principalShareholder: organization.principalShareholder,
        state: locationData.state,
        type: organization.type,
        userId: locationData.userId,
        website: locationData.website ?? '',
      });

    const location = await this.locationRepository.create({
      ...locationData,
      name: locationData.name.trim(),
      organizationId: locationOrganization.id,
      parentOrganizationId: organizationId,
    });

    // update wallet location after onboarding.
    this.revstackWalletRepo.update(
      {
        locationId: location.id,
      },
      {
        where: {
          revstackOrganizationId: locationOrganization.id,
        },
      },
    );

    return location;
  }

  async updateLocation(
    locationId: string,
    organizationId: string,
    data: UpdateRevstackLocationDto,
  ) {
    const location = await this.locationRepository.findOne({
      where: { id: locationId, parentOrganizationId: organizationId },
    });

    if (!location) {
      throw new Error('Location not found');
    }

    await this.revstackOrgService.updateOrg(location.organizationId, data);
  }

  async deleteLocation(data: { locationId: string; organizationId: string }) {
    const { locationId, organizationId } = data;

    const location = await this.locationRepository.findOne({
      where: { id: locationId, organizationId },
    });

    if (!location) {
      throw new Error('Location not found');
    }

    return location.destroy();
  }

  async getLocations(organizationId: string, query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
      return await this.locationRepository
        .query({
          filter: {
            ...queryInput.filter,
            $and: [{
              parentOrganizationId: organizationId,
            }]
          },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .execute();
    }

  async getLocation(locationId: string, organizationId: string) {
    return this.locationRepository.findOne({
      where: { id: locationId, parentOrganizationId: organizationId },
    });
  }

  async findLocationById(locationId: string) {
    return this.locationRepository.findOne({
      where: { id: locationId },
    });
  }
}
