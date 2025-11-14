import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { AdminFamilyService } from './admin-family.service';
import { Controller, Get, Param, UseFilters } from '@nestjs/common';
import { successResponse } from 'src/core/http/responses/common.response';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { FamilyService } from 'src/domain/family/family.service';

@Controller('admin/family')
@ApiTags('Admin family')
@ApiBearerAuth()
@ApiBasicAuth()
@UseFilters(BaseAppExceptionsFilter)
export class AdminFamilyController {
  constructor(private readonly familyService: FamilyService) {}

  @Get('/by-userid/:userId')
  @ApiOperation({
    description: 'Find a family by user id',
  })
  @ApiParam({
    type: String,
    name: 'userId',
  })
  async getFamilyByUserId(@Param('userId') userId: string) {
    const family = await this.familyService.getFamilyByUserId(userId);
    return successResponse(family);
  }
}
