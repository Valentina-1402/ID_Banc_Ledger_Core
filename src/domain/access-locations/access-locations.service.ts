import { Inject, Injectable } from '@nestjs/common';
import AccessLocationModel from 'src/core/database/models/access-location.model';
import { APP_REPOSITORIES } from 'src/core/constants';
import { AppInputException } from 'src/core/exceptions';
import { OrganizationService } from '../organization/organization.service';
import { createAccessLocationDTO } from './dto/create-access-locations.dto';
import { UpdateAccessLocationDTO } from './dto/update-access-locations.dto';
import { AccessLocationRepository } from 'src/core/database/repositories/access-locations.repo';

@Injectable()
export class AccessLocationsService {
  constructor(
    @Inject(APP_REPOSITORIES.ACCESS_LOCATIONS)
    private readonly accessLocationRepository: AccessLocationRepository,
    private readonly organizationService: OrganizationService,
  ) {}

  async createAccessLocation(
    params: createAccessLocationDTO,
  ): Promise<AccessLocationModel> {
    const business = await this.organizationService.findById(params.businessId);

    if (!business) throw new AppInputException('Organization does not exist');

    const newAccessLocation = await this.accessLocationRepository.create({
      name: params.name,
      businessId: params.businessId,
      businessName: business.name,
    });

    return newAccessLocation;
  }

  async getAccessLocations(businessId: string): Promise<AccessLocationModel[]> {
    const accessLocations = await this.accessLocationRepository.findAll({
      where: {
        businessId,
      },
    });
    return accessLocations;
  }

  async getAccessLocation(
    businessId: string,
    accessLocationId: string,
  ): Promise<AccessLocationModel | undefined> {
    const accessLocation = await this.accessLocationRepository.findOne({
      where: {
        businessId,
        id: accessLocationId,
      },
    });

    if (!accessLocation)
      throw new AppInputException('Invalid Access Location ID');

    return accessLocation;
  }

  async updateAccessLocation(
    params: UpdateAccessLocationDTO,
    accessLocationId: string,
    businessId: string,
  ) {
    const accessLocation = await this.accessLocationRepository.findOne({
      where: { businessId, id: accessLocationId },
    });
    if (!accessLocation) throw new AppInputException('Invalid Access Location');
    const { name } = params;
    accessLocation.update({
      name: name ? name : accessLocation.name,
    });
    return accessLocation;
  }

  async deleteAccessLocation(
    businessId: string,
    accessLocationId: string,
  ): Promise<boolean> {
    const accessLocation = await this.accessLocationRepository.findOne({
      where: {
        id: accessLocationId,
        businessId,
      },
    });

    if (!accessLocation)
      throw new AppInputException('Invalid Access Location ID');

    await this.accessLocationRepository.destroy({
      where: { id: accessLocationId, businessId },
    });

    return true;
  }
}
