import { Body, Controller, Get, Query, UseFilters } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiResponse, ApiTags } from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { AdminCheckinCheckoutService } from './admin.checkin-checkout.service';
import { successResponse } from 'src/core/http/responses/common.response';
import { CheckInCheckOutAnalyticsDTO } from 'src/domain/checkin-checkout/dto/checkin-checkout-analytics.dto';
import { CheckinCheckoutService } from 'src/domain/checkin-checkout/checkin-checkout.service';
import { CheckInCheckOutAnalyticsResponse } from 'src/core/http/responses/models/checkin-checkout-analytics.response';
import { CheckInCheckOutResponse } from 'src/core/http/responses/models/checkin-checkout.response';

@Controller('admin/checkin-checkout')
@ApiBearerAuth()
@ApiTags('check-in / check-out admin')
@UseFilters(BaseAppExceptionsFilter)
export class AdminCheckinCheckoutController {
  constructor(
    private readonly adminCheckInCheckOutService: AdminCheckinCheckoutService,
    private readonly checkInCheckOutService: CheckinCheckoutService,
  ) {}

  @ApiResponse({
    type: CheckInCheckOutResponse,
  })
  @Get()
  async getAll() {
    const locationChecks = await this.adminCheckInCheckOutService.findAll();

    return successResponse(locationChecks);
  }

  @ApiBody({
    type: CheckInCheckOutAnalyticsDTO,
    description: 'Admin get analytics for all checkins & checkouts',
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
