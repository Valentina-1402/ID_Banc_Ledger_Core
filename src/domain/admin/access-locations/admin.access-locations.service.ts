import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import AccessLocationModel from 'src/core/database/models/access-location.model';

@Injectable()
export class AdminAccessLocationsService {
  constructor(
    @Inject(APP_REPOSITORIES.ACCESS_LOCATIONS)
    private readonly accessLocationRepository: typeof AccessLocationModel,
  ) {}

  async getAccessLocations() {
    return this.accessLocationRepository.findAll({});
  }
}
