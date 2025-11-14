import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import CheckInCheckOutModel from 'src/core/database/models/checkin-checkout.model';
import { CheckInCheckOutResponse } from 'src/core/http/responses/models/checkin-checkout.response';

@Injectable()
export class AdminCheckinCheckoutService {
  constructor(
    @Inject(APP_REPOSITORIES.CHECKIN_CHECKOUT)
    private readonly checkInCheckoutRepository: typeof CheckInCheckOutModel,
  ) {}

  async findAll(): Promise<CheckInCheckOutResponse[]> {
    const record = await this.checkInCheckoutRepository.findAll({});

    return record;
  }
}
