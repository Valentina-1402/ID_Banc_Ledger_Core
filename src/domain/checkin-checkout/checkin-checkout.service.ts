import { Inject, Injectable } from '@nestjs/common';
import { Op } from 'sequelize';
import { APP_REPOSITORIES } from 'src/core/constants';
import CheckInCheckOutModel from 'src/core/database/models/checkin-checkout.model';
import { CreateCheckInCheckOutDTO } from './dto/create-checkin-checkout.dto';
import { SvixIntegrationEventBusService } from '../notification/event/svix/svix-integration-event-bus.service';
import { LocationCheckEvent } from 'src/core/events/LocationCreatedEvent.event';
import { AppInputException } from 'src/core/exceptions';
import { LocationCheckType } from 'src/core/types/enums';
import { CheckInCheckOutAnalyticsDTO } from './dto/checkin-checkout-analytics.dto';
import { CheckInCheckOutAnalyticsResponse } from 'src/core/http/responses/models/checkin-checkout-analytics.response';
import { CheckInCheckoutRepository } from 'src/core/database/repositories/checkin-checkout.repo';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { AccessLocationRepository } from 'src/core/database/repositories/access-locations.repo';
import { UserRepository } from 'src/core/database/repositories/user.repo';

@Injectable()
export class CheckinCheckoutService {
  constructor(
    @Inject(APP_REPOSITORIES.CHECKIN_CHECKOUT)
    private readonly checkInCheckoutRepository: CheckInCheckoutRepository,
    @Inject(APP_REPOSITORIES.ACCESS_LOCATIONS)
    private readonly accessLocationRepository: AccessLocationRepository,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
    private readonly svixEventBusServcie: SvixIntegrationEventBusService,
  ) {}

  async createRecord(
    params: CreateCheckInCheckOutDTO,
  ): Promise<CheckInCheckOutModel> {
    const organization = await this.organizationRepository.findByPk(
      params.organizationId,
    );

    if (!organization) {
      throw new AppInputException('Invalid organization ID');
    }

    const user = await this.userRepository.findByPk(params.userId);

    if (!user) {
      throw new AppInputException('Invalid user Id');
    }

    const accessLocation = await this.accessLocationRepository.findByPk(
      params.accessLocationId,
    );

    if (!accessLocation) {
      throw new AppInputException('Invalid access location ID');
    }

    if (organization.id !== accessLocation.businessId) {
      throw new AppInputException(
        'Access location does not belong to the given organization',
      );
    }

    const newRecord = await this.checkInCheckoutRepository.create({
      type: params.type,
      accessLocationId: params.accessLocationId,
      accessLocationName: organization.name,
      userId: params.userId,
      userName: `${user.firstName ?? ''} ${user.middleName ?? ''} ${
        user.lastName ?? ''
      }`.replaceAll(' ', ''),
      organizationId: params.organizationId,
      organizationName: organization.name,
      appId: params.appId,
      timeStamp: new Date().getTime().toString(),
    });

    const event = new LocationCheckEvent({
      type: newRecord.type,
      accessLocationId: newRecord.accessLocationId,
      accessLocationName: newRecord.accessLocationName,
      userId: newRecord.userId,
      userFullName: newRecord.accessLocationName,
      organizationName: newRecord.organizationName,
    });

    await this.svixEventBusServcie.publish(event);

    return newRecord;
  }

  async findById(id: string): Promise<CheckInCheckOutModel> {
    const record = await this.checkInCheckoutRepository.findOne({
      where: { id },
    });

    if (!record) throw new AppInputException('This record does not exist');

    return record;
  }

  async findByAccessLocation(
    accessLocationId: string,
  ): Promise<CheckInCheckOutModel[]> {
    const record = await this.checkInCheckoutRepository.findAll({
      where: { accessLocationId },
    });

    return record;
  }

  async findByOrganization(
    organizationId: string,
  ): Promise<CheckInCheckOutModel[]> {
    const record = await this.checkInCheckoutRepository.findAll({
      where: { organizationId },
    });

    return record;
  }

  async getAnalytics(
    body: CheckInCheckOutAnalyticsDTO,
    query: object,
  ): Promise<CheckInCheckOutAnalyticsResponse> {
    const checkInRecords = await this.checkInCheckoutRepository.findAll({
      where: {
        type: LocationCheckType.CHECK_IN,
        created_at: {
          [Op.between]: [Number(body.startDate), Number(body.endDate)],
        },
        ...query,
      },
    });

    const checkOutRecords = await this.checkInCheckoutRepository.findAll({
      where: {
        type: LocationCheckType.CHECK_OUT,
        created_at: {
          [Op.between]: [Number(body.startDate), Number(body.endDate)],
        },
        ...query,
      },
    });

    const checkInTime = checkInRecords.map((record) => {
      return record.timeStamp;
    });

    const checkOutTime = checkOutRecords.map((record) => {
      return record.timeStamp;
    });

    const totalCheckInTime = checkInTime.reduce((accumulator, currentValue) => {
      return accumulator + Number(currentValue);
    }, 0);

    const totalCheckOutTime = checkOutTime.reduce(
      (accumulator, currentValue) => {
        return accumulator + Number(currentValue);
      },
      0,
    );

    // This divides the total checkin time by the number
    // of checkIns in order to get the average checkIn time
    const AVGCheckInTime = Math.round(
      totalCheckInTime / checkInTime.length,
    ).toString();

    // This divides the total checkout time by the number
    // of checkouts in order to get the average checkOut time
    const AVGCheckOutTime = Math.round(
      totalCheckOutTime / checkOutTime.length,
    ).toString();

    return {
      totalNumberOfCheckIn: checkInRecords.length,
      totalNumberOfCheckOut: checkOutRecords.length,
      AVGCheckInTime,
      AVGCheckOutTime,
    };
  }
}
