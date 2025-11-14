import { Body, Controller, Get, Post, UseFilters } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminAccessLocationsService } from './admin.access-locations.service';
import { successResponse } from 'src/core/http/responses/common.response';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { AccessLocationResponse } from 'src/core/http/responses/models/access-locations.response';
import { createAccessLocationDTO } from 'src/domain/access-locations/dto/create-access-locations.dto';
import { AccessLocationsService } from 'src/domain/access-locations/access-locations.service';

@Controller('admin/access-locations')
@ApiBearerAuth()
@ApiTags('access locations admin')
@UseFilters(BaseAppExceptionsFilter)
export class AdminAccessLocationsController {
  constructor(
    private readonly adminAccessLocationService: AdminAccessLocationsService,
    private readonly accessLocationService: AccessLocationsService,
  ) {}

  @ApiResponse({
    type: [AccessLocationResponse],
  })
  @Get()
  async getAccesLocations() {
    const accessLocations =
      await this.adminAccessLocationService.getAccessLocations();

    return successResponse(accessLocations);
  }

  @ApiBody({
    type: createAccessLocationDTO,
    description: 'Create Access Location',
  })
  @ApiResponse({
    type: AccessLocationResponse,
  })
  @Post()
  async createAccessLocation(@Body() body: createAccessLocationDTO) {
    const accessLocation =
      await this.accessLocationService.createAccessLocation(body);

    return successResponse(accessLocation);
  }
}
