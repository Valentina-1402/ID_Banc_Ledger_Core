import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseFilters,
} from '@nestjs/common';
import { SchoolablePaySchoolGroupService } from './schoolablepay-groups.service';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { SchoolablePayK12RegistrationGroupDto } from '../dto/schoolablepay.k12.dto';
import { SchoolAuth } from '../decorator/schoolauth.decorator';
import { successResponse } from 'src/core/http/responses/common.response';
import { SchoolablePayTertiaryRegistrationGroupDto } from '../dto/schoolablepay.tertiary.dto';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { UpdateGroupSchoolAuthTypeDto } from './dto/index.dto';

@Controller('app/schoolablepay/school/groups')
@UseFilters(BaseAppExceptionsFilter)
@ApiTags('SchoolablePay School Groups')
@ApiSecurity({
  'x-api-key': [],
})
export class SchoolablePaySchoolGroupController {
  constructor(
    private readonly schoolGroupService: SchoolablePaySchoolGroupService,
  ) {}

  @Post('/register/k12')
  @ApiBody({
    type: SchoolablePayK12RegistrationGroupDto,
  })
  @ApiOperation({
    summary: 'An endpoint to register a K12 school in a group',
  })
  async registerK12School(
    @Body() data: SchoolablePayK12RegistrationGroupDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.schoolGroupService.registerK12School(
      data,
      schoolId,
    );
    return successResponse(response);
  }

  @Post('/register/tetiary')
  @ApiBody({
    type: SchoolablePayTertiaryRegistrationGroupDto,
  })
  @ApiOperation({
    summary: 'An endpoint to register a Tetiary school in a group',
  })
  async registerTetiarySchool(
    @Body() data: SchoolablePayTertiaryRegistrationGroupDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.schoolGroupService.registerTetiarySchool(
      data,
      schoolId,
    );
    return successResponse(response);
  }

  @Get()
  @ApiOperation({
    summary: 'An endpoint to get schools that are in my group',
  })
  async getSchools(
    @Query() query: PaginationQueryDto,
    @SchoolAuth() schoolId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response = await this.schoolGroupService.getSchools(
      { queryInput },
      schoolId,
    );
    return successResponse(response);
  }

  @Post('/disable/:schoolId')
  @ApiParam({
    type: String,
    name: 'schoolId',
  })
  @ApiOperation({
    summary: 'An endpoint to disable a school that is part of a group',
  })
  async disableSchool(
    @Param('schoolId') schoolId: string,
    @SchoolAuth() parentSchoolId: string,
  ) {
    const response = await this.schoolGroupService.disableSchool({
      parentSchoolId,
      schoolId,
    });
    return successResponse(response);
  }

  @Post('/update-auth-type')
  @ApiBody({
    type: UpdateGroupSchoolAuthTypeDto,
  })
  @ApiOperation({
    summary:
      'An endpoint to update auth type for a school that is part of a group',
  })
  async updateAuthType(
    @Body() data: UpdateGroupSchoolAuthTypeDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.schoolGroupService.updateAuthType(
      data,
      schoolId,
    );
    return successResponse(response);
  }
}
