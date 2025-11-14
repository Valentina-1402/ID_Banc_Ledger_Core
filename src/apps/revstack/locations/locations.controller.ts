import {
  Controller,
  Post,
  Param,
  Body,
  Put,
  Delete,
  Get,
  UseFilters,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBasicAuth,
  ApiTags,
  ApiCreatedResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiInternalServerErrorResponse,
  ApiBody,
  ApiOkResponse,
} from '@nestjs/swagger';
import { CreateRevstackLocationDto } from './dtos/create.dto';
import { UpdateRevstackLocationDto } from './dtos/update.dto';
import { RevstackLocationService } from './locations.service';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { PaginationQueryDto } from 'src/core/utils/paginator/query-dto';
import { successResponse } from 'src/core/http/responses/common.response';

@ApiBearerAuth()
@ApiBasicAuth()
@ApiTags('Revstack Locations')
@Controller('app/revstack/organization/:organizationId/locations')
@UseFilters(BaseAppExceptionsFilter)
export class RevstackLocationsController {
  constructor(
    private readonly revstackLocationService: RevstackLocationService,
  ) {}

  @Post()
  @ApiCreatedResponse({ description: 'Location created successfully' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Forbidden' })
  @ApiNotFoundResponse({ description: 'Organization not found' })
  @ApiInternalServerErrorResponse({ description: 'Internal server error' })
  @ApiBody({ type: CreateRevstackLocationDto })
  async createLocation(
    @Param('organizationId') organizationId: string,
    @Body() data: CreateRevstackLocationDto,
  ) {
    return await this.revstackLocationService.createLocation(
      organizationId,
      data,
    );
  }

  @Put(':locationId')
  @ApiOkResponse({ description: 'Location updated successfully' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Forbidden' })
  @ApiNotFoundResponse({ description: 'Location not found' })
  @ApiInternalServerErrorResponse({ description: 'Internal server error' })
  @ApiBody({ type: UpdateRevstackLocationDto })
  async updateLocation(
    @Param('locationId') locationId: string,
    @Param('organizationId') organizationId: string,
    @Body() data: UpdateRevstackLocationDto,
  ) {
    return await this.revstackLocationService.updateLocation(
      locationId,
      organizationId,
      data,
    );
  }

  @Delete(':locationId')
  @ApiOkResponse({ description: 'Location deleted successfully' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Forbidden' })
  @ApiNotFoundResponse({ description: 'Location not found' })
  @ApiInternalServerErrorResponse({ description: 'Internal server error' })
  async deleteLocation(
    @Param('locationId') locationId: string,
    @Param('organizationId') organizationId: string,
  ) {
    return await this.revstackLocationService.deleteLocation({
      locationId,
      organizationId,
    });
  }

  @Get()
  @ApiOkResponse({ description: 'Locations retrieved successfully' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Forbidden' })
  @ApiNotFoundResponse({ description: 'Organization not found' })
  @ApiInternalServerErrorResponse({ description: 'Internal server error' })
  async getLocations(@Param('organizationId') organizationId: string, @Query() query: PaginationQueryDto) {
    const locations =  await this.revstackLocationService.getLocations(organizationId, query);
    return successResponse(locations)
  }

  @Get(':locationId')
  @ApiOkResponse({ description: 'Location retrieved successfully' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Forbidden' })
  @ApiNotFoundResponse({ description: 'Location not found' })
  @ApiInternalServerErrorResponse({ description: 'Internal server error' })
  async getLocation(
    @Param('locationId') locationId: string,
    @Param('organizationId') organizationId: string,
  ) {
    return await this.revstackLocationService.getLocation(
      locationId,
      organizationId,
    );
  }
}
