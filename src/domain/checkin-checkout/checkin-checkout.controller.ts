import {
  Controller,
  Get,
  Param,
  Body,
  Query,
  UseFilters,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { CheckinCheckoutService } from './checkin-checkout.service';
import { successResponse } from 'src/core/http/responses/common.response';
import { CheckInCheckOutAnalyticsDTO } from './dto/checkin-checkout-analytics.dto';
import { CreateCheckInCheckOutDTO } from './dto/create-checkin-checkout.dto';
import { CheckInCheckOutResponse } from 'src/core/http/responses/models/checkin-checkout.response';
import { CheckInCheckOutAnalyticsResponse } from 'src/core/http/responses/models/checkin-checkout-analytics.response';

@Controller('checkin-checkout')
@ApiBearerAuth()
@ApiTags('Check-in / Check-out')
@UseFilters(BaseAppExceptionsFilter)
export class CheckinCheckoutController {
  constructor(
    private readonly checkInCheckOutService: CheckinCheckoutService,
  ) {}

  @ApiBody({
    type: CreateCheckInCheckOutDTO,
    description: 'Create New Location Check',
  })
  @ApiResponse({
    type: CheckInCheckOutResponse,
  })
  @Post()
  async createLocationCheck(@Body() body: CreateCheckInCheckOutDTO) {
    const locationCheck = await this.checkInCheckOutService.createRecord(body);

    return successResponse(locationCheck);
  }

  @ApiParam({
    type: String,
    name: 'id',
  })
  @ApiResponse({
    type: CheckInCheckOutResponse,
  })
  @Get(':id')
  async getLocationCheck(@Param('id') id: string) {
    const locationCheck = await this.checkInCheckOutService.findById(id);

    return successResponse(locationCheck);
  }

  @ApiParam({
    type: String,
    name: 'accessLocationId',
  })
  @ApiResponse({
    type: [CheckInCheckOutResponse],
  })
  @Get('access-location/:accessLocationId')
  async getByAccessId(@Param('accessLocationId') accessLocationId: string) {
    const locationCheck =
      await this.checkInCheckOutService.findByAccessLocation(accessLocationId);

    return successResponse(locationCheck);
  }

  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @ApiResponse({
    type: [CheckInCheckOutResponse],
  })
  @Get('organization/:organizationId')
  async getByOrganizationId(@Param('organizationId') organizationId: string) {
    const locationCheck = await this.checkInCheckOutService.findByOrganization(
      organizationId,
    );

    return successResponse(locationCheck);
  }

  @ApiBody({
    type: CheckInCheckOutAnalyticsDTO,
    description: 'Get analytics for all checkins & checkouts',
  })
  @ApiResponse({
    type: CheckInCheckOutAnalyticsResponse,
  })
  @Get('analytics/all')
  async getAnalytics(
    @Body() body: CheckInCheckOutAnalyticsDTO,
    @Query() query: object,
  ) {
    const analytics = await this.checkInCheckOutService.getAnalytics(
      body,
      query,
    );
    return successResponse(analytics);
  }
}
