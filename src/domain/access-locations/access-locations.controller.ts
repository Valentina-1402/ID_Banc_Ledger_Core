import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Put,
  UseFilters,
} from '@nestjs/common';

import { AccessLocationsService } from './access-locations.service';
import { successResponse } from 'src/core/http/responses/common.response';
import { createAccessLocationDTO } from './dto/create-access-locations.dto';
import { UpdateAccessLocationDTO } from './dto/update-access-locations.dto';
import {
  ApiBearerAuth,
  ApiBody,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { AccessLocationResponse } from 'src/core/http/responses/models/access-locations.response';

@Controller('access-locations')
@ApiBearerAuth()
@ApiTags('Access Locations')
@UseFilters(BaseAppExceptionsFilter)
export class AccessLocationsController {
  constructor(private readonly accessLocationService: AccessLocationsService) {}

  @ApiParam({
    type: String,
    name: 'businessId',
  })
  @ApiParam({
    type: String,
    name: 'accessLocationId',
  })
  @ApiResponse({
    type: AccessLocationResponse,
  })
  @Get(':businessId/:accessLocationId')
  async getAccessLocation(
    @Param('businessId') businessId: string,
    @Param('accessLocationId') accessLocationId: string,
  ) {
    const accessLocation = await this.accessLocationService.getAccessLocation(
      businessId,
      accessLocationId,
    );

    return successResponse(accessLocation);
  }

  @ApiParam({
    type: String,
    name: 'businessId',
  })
  @ApiResponse({
    type: [AccessLocationResponse],
  })
  @Get(':businessId')
  async getAccesLocations(@Param('businessId') businessId: string) {
    const accessLocations = await this.accessLocationService.getAccessLocations(
      businessId,
    );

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

  @ApiBody({
    type: UpdateAccessLocationDTO,
    description: 'Update Access Location',
  })
  @ApiResponse({
    type: AccessLocationResponse,
  })
  @Put(':businessId/:accessLocationId')
  async updateAccessLocation(
    @Param('businessId') businessId: string,
    @Param('accessLocationId') accessLocationId: string,
    @Body() body: UpdateAccessLocationDTO,
  ) {
    const acccesLocation =
      await this.accessLocationService.updateAccessLocation(
        body,
        accessLocationId,
        businessId,
      );

    return successResponse({ acccesLocation });
  }

  @ApiResponse({
    status: 200,
  })
  @Delete(':businessId/:accessLocationId')
  async deleteAccessLocation(
    @Param('businessId') businessId: string,
    @Param('accessLocationId') accessLocationId: string,
  ) {
    await this.accessLocationService.deleteAccessLocation(
      businessId,
      accessLocationId,
    );

    return successResponse(true, { message: 'Access Location deleted' });
  }
}
