import {
  UseGuards,
  UseFilters,
  Controller,
  Body,
  Param,
  Post,
  Delete,
  Get,
  Patch,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { OrganizationMemberGuard } from 'src/core/guards/organization-member.guard';
import { successResponse } from 'src/core/http/responses/common.response';
import { RevstackCustomerService } from './customer.service';
import {
  PaginationQueryDto,
  HttpResourceQuery,
} from 'src/core/utils/paginator/query-dto';

@ApiBearerAuth()
@ApiTags('Revstack Customer groups')
@UseGuards(OrganizationMemberGuard)
@UseFilters(BaseAppExceptionsFilter)
@Controller('app/revstack/organization/:organizationId/customer-groups')
export class RevstackCustomerGroupController {
  constructor(private readonly customerService: RevstackCustomerService) {}
  @Post('')
  @ApiParam({ name: 'organizationId', type: String })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Name of the group',
        },
        description: {
          type: 'string',
          description: 'Description of the group',
        },
        locationId: {
          type: 'string',
          description: 'Location id of the group',
        },
      },
    },
  })
  @ApiOperation({ summary: 'Create customer group' })
  async createCustomerGroup(
    @Param('organizationId') organizationId: string,
    @Body() body: { name: string; description: string; locationId?: string },
  ) {
    const resp = await this.customerService.createCustomerGroup(
      organizationId,
      body,
    );
    return successResponse(resp);
  }

  @Patch(':groupId')
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'groupId', type: String })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Name of the group',
        },
        description: {
          type: 'string',
          description: 'Description of the group',
        },
        locationId: {
          type: 'string',
          description: 'Location id of the group',
        },
      },
    },
  })
  @ApiOperation({ summary: 'Update customer group' })
  async updateCustomerGroup(
    @Param('groupId') groupId: string,
    @Body() body: { name: string; description: string },
  ) {
    const resp = await this.customerService.updateGroup(groupId, body);
    return successResponse(resp);
  }

  @Get('')
  @ApiParam({ name: 'organizationId', type: String })
  @ApiOperation({ summary: 'List customer groups' })
  @ApiQuery({ name: 'filterJsonUrlEncoded', required: false, type: String })
  async getCustomerGroups(
    @Param('organizationId') organizationId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.customerService.findGroupBy(
      organizationId,
      queryInput,
    );
    return successResponse(resp);
  }

  @Get(':groupId')
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'groupId', type: String })
  @ApiOperation({ summary: 'Get customer group' })
  async getCustomerGroup(
    @Param('organizationId') organizationId: string,
    @Param('groupId') groupId: string,
  ) {
    const resp = await this.customerService.getCustomerGroupById(
      organizationId,
      groupId,
    );
    return successResponse(resp);
  }

  @Get(':groupId/members')
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'groupId', type: String })
  @ApiOperation({ summary: 'Get customer group members' })
  @ApiQuery({ name: 'filterJsonUrlEncoded', required: false, type: String })
  async getCustomerGroupMembers(
    @Param('organizationId') organizationId: string,
    @Param('groupId') groupId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.customerService.getCustomerGroupMembers(
      organizationId,
      groupId,
      queryInput,
    );
    return successResponse(resp);
  }

  @Post('/:groupId/customers/:customerId')
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'customerId', type: String })
  @ApiParam({ name: 'groupId', type: String })
  @ApiOperation({ summary: 'Add customer to group' })
  async addCustomerToGroup(
    @Param('organizationId') organizationId: string,
    @Param('customerId') customerId: string,
    @Param('groupId') groupId: string,
  ) {
    const resp = await this.customerService.addCustomerToGroup(
      organizationId,
      customerId,
      groupId,
    );
    return successResponse(resp);
  }

  @Delete('/:groupId/groups/:customerId')
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'customerId', type: String })
  @ApiParam({ name: 'groupId', type: String })
  @ApiOperation({ summary: 'Remove customer from group' })
  async removeCustomerFromGroup(
    @Param('organizationId') organizationId: string,
    @Param('customerId') customerId: string,
    @Param('groupId') groupId: string,
  ) {
    const resp = await this.customerService.removeCustomerFromGroup(
      organizationId,
      customerId,
      groupId,
    );
    return successResponse(resp);
  }

  @Get('/customers/:customerId')
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'customerId', type: String })
  @ApiOperation({ summary: 'Get customer groups' })
  async getCustomerGroupsByCustomerId(
    @Param('organizationId') organizationId: string,
    @Param('customerId') customerId: string,
  ) {
    const resp = await this.customerService.getCustomerGroupsByCustomerId(
      organizationId,
      customerId,
    );
    return successResponse(resp);
  }
}
