import { Body, Controller, Delete, Get, Param, Post, Put, UseFilters } from "@nestjs/common";
import { ApiBody, ApiParam, ApiResponse, ApiSecurity, ApiTags } from "@nestjs/swagger";
import { BaseAppExceptionsFilter } from "src/core/exceptions";
import { SchoolableAccessLocationsService } from "./schoolable-access-locations.service";
import { AccessLocationResponse } from "src/core/http/responses/models/access-locations.response";
import { SchoolAuth } from "../decorator/schoolauth.decorator";
import { successResponse } from "src/core/http/responses/common.response";
import { CreateSchoolablePayBusinessLocationDto } from "../dto/schoolablepay.shared.dto";
import { UpdateAccessLocationDTO } from "src/domain/access-locations/dto/update-access-locations.dto";

@Controller('app/schoolablepay/access-locations')
@UseFilters(BaseAppExceptionsFilter)
@ApiTags('SchoolablePay Access Locations')
@ApiSecurity({
  'x-api-key': [],
})
export class SchoolablePayAccessLocationsController {
    constructor(private readonly schoolableAccessLocationService: SchoolableAccessLocationsService) {}

    @ApiParam({
    type: String,
        name: 'accessLocationId',
    })
    @ApiResponse({
        type: AccessLocationResponse,
    })
    @Get('/:accessLocationId')
    async getAccessLocation(
        @Param('accessLocationId') accessLocationId: string,
        @SchoolAuth() schoolId: string,
    ) {
        const accessLocation = await this.schoolableAccessLocationService.getAccessLocation(
            schoolId,
            accessLocationId,
        );
        return successResponse(accessLocation);
    }
    
    @ApiResponse({
        type: [AccessLocationResponse],
    })
    @Get('/list')
    async getAccesLocations(@SchoolAuth() schoolId: string) {
        const accessLocations = await this.schoolableAccessLocationService.getAccessLocations(
            schoolId,
        );
        return successResponse(accessLocations);
    }
    
    @ApiBody({
        type: CreateSchoolablePayBusinessLocationDto,
        description: 'Create Access Location',
    })
    @ApiResponse({
        type: AccessLocationResponse,
    })
    @Post()
    async createAccessLocation(@Body() body: CreateSchoolablePayBusinessLocationDto, @SchoolAuth() schoolId: string) {
        const accessLocation = await this.schoolableAccessLocationService.createAccessLocation(body, schoolId);
        return successResponse(accessLocation);
    }
    
    @ApiBody({
        type: UpdateAccessLocationDTO,
        description: 'Update Access Location',
    })
    @ApiResponse({
        type: AccessLocationResponse,
    })
    @Put(':accessLocationId')
    async updateAccessLocation(
        @Param('accessLocationId') accessLocationId: string,
        @Body() body: UpdateAccessLocationDTO,
        @SchoolAuth() schoolId: string
    ) {
    const acccesLocation =
        await this.schoolableAccessLocationService.updateAccessLocation(body, accessLocationId, schoolId);
        return successResponse({ acccesLocation });
    }
    
    @ApiResponse({
        status: 200,
    })
    @Delete('/:accessLocationId')
    async deleteAccessLocation(
        @Param('accessLocationId') accessLocationId: string,
        @SchoolAuth() schoolId: string,
    ) {
        await this.schoolableAccessLocationService.deleteAccessLocation(
            accessLocationId,
            schoolId,
        );
        return successResponse(true, { message: 'Access Location deleted' });
    }
}