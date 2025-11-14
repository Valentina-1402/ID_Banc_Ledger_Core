import {
  Controller,
  Get,
  Param,
  Post,
  UseFilters,
  Body,
  Request,
  Query,
  Patch,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBasicAuth,
  ApiParam,
  ApiResponse,
  ApiBody,
  ApiTags,
} from '@nestjs/swagger';
import { OrganizationResponse } from '../../../core/http/responses/models/organization.response';
import { successResponse } from '../../../core/http/responses/common.response';
import { VerifyOrganizationDTO } from '../../organization/dto/organization.dto';
import { RequestWithAuthUser } from '../../../core/types/models/auth.representation';
import { AdminOrganizationService } from './admin.organization.service';
import { BaseAppExceptionsFilter } from '../../../core/exceptions/base.exception';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { CreateSchoolOnLittleDto } from './dto';
import { UpdateLittleOrganizationDto } from 'src/apps/little/dto/little.dto';

@ApiTags('organization admin')
@Controller('admin/organization')
@ApiBearerAuth()
@ApiBasicAuth()
@UseFilters(BaseAppExceptionsFilter)
export class AdminOrganizationController {
  constructor(
    private readonly adminOrganizationService: AdminOrganizationService,
  ) {}

  @ApiResponse({
    type: [OrganizationResponse],
  })
  @Get()
  async getAllOrganizations() {
    const orgs = await this.adminOrganizationService.getAllOrganizations();
    return successResponse(orgs);
  }

  @ApiResponse({
    type: OrganizationResponse,
  })
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @Get(':organizationId')
  async getOneOrganization(@Param('organizationId') organizationId: string) {
    const org = await this.adminOrganizationService.getOneOrganization(
      organizationId,
    );
    return successResponse(org);
  }

  @ApiResponse({
    type: OrganizationResponse,
  })
  @ApiBody({
    type: VerifyOrganizationDTO,
  })
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @Post(':organizationId/verify')
  async verifyOrganization(
    @Param('organizationId') organizationId: string,
    @Body() { verify }: { verify: boolean },
    @Request() req: RequestWithAuthUser,
  ) {
    const response = await this.adminOrganizationService.verifyAnOrganization(
      organizationId,
      verify,
      req.user.userId,
    );

    return successResponse(response);
  }

  @ApiResponse({
    type: OrganizationResponse,
  })
  @ApiBody({
    type: CreateSchoolOnLittleDto,
  })
  @Post('/little/create-school')
  async createSchoolOnLittle(@Body() body: CreateSchoolOnLittleDto) {
    const response = await this.adminOrganizationService.createSchoolOnLittle(
      body,
    );

    return successResponse(response);
  }

  @ApiBody({
    type: UpdateLittleOrganizationDto,
  })
  @Patch('/little/update-school')
  async updateSchool(@Body() body: UpdateLittleOrganizationDto) {
    await this.adminOrganizationService.updateSchool(body);

    return successResponse({
      message: 'School info updated!!!',
    });
  }

  @Get('/little/organizations')
  async listTransactions(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);

    const resp = await this.adminOrganizationService.listLittleOrganizations({
      queryInput,
    });

    return resp;
  }
}
