import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Request,
  UseFilters,
} from '@nestjs/common';
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from '../../../core/exceptions';
import { successResponse } from '../../../core/http/responses/common.response';
import { RequestWithAuthUser } from '../../../core/types/models/auth.representation';
import {
  OrganizationMemberResponseDto,
  OrganizationMemberInviteDto,
  OrganizationMemberInviteResponseDto,
  AddOrganizationMemberDto,
} from '../dto/organization-member.dto';
import { OrganizationMemberService } from './organization-members.service';

@ApiBearerAuth()
@ApiBasicAuth()
@ApiTags('organization/members')
@Controller('organization/:organizationId/members')
@UseFilters(BaseAppExceptionsFilter)
export class OrganizationMemberController {
  constructor(
    private readonly organizationMembersService: OrganizationMemberService,
  ) {}

  @Post()
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  async addOrganizationMembers(
    @Request() req: RequestWithAuthUser,
    @Param('organizationId') organizationId: string,
    @Body() body: AddOrganizationMemberDto,
  ) {
    const members =
      await this.organizationMembersService.inviteOrganizationMember(
        organizationId,
        body,
      );
    return successResponse(members);
  }

  @Get()
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @ApiResponse({
    type: [OrganizationMemberResponseDto],
    description: 'organization members',
  })
  async getOrganizationMembers(
    @Request() req: RequestWithAuthUser,
    @Param('organizationId') organizationId: string,
  ) {
    const members =
      await this.organizationMembersService.getOrganizationMembers(
        organizationId,
      );
    return successResponse(members);
  }

  @ApiResponse({
    type: OrganizationMemberResponseDto,
    description: 'organization member',
  })
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @Get(':memberId')
  async getOrganizationMember(
    @Request() req: RequestWithAuthUser,
    @Param('memberId') memberId: string,
    @Param('organizationId') organizationId: string,
  ) {
    const member = await this.organizationMembersService.getOrganizationMember(
      organizationId,
      memberId,
    );
    return successResponse(member);
  }
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @Delete(':memberId/delete')
  async deleteOrganizationMember(
    @Request() req: RequestWithAuthUser,
    @Param('memberId') memberId: string,
    @Param('organizationId') organizationId: string,
  ) {
    return this.organizationMembersService.deleteOrganizationMember(
      organizationId,
      memberId,
      req.user.userId,
    );
  }

  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @ApiBody({
    type: OrganizationMemberInviteDto,
    description: 'resend organization invite',
  })
  @ApiResponse({
    type: OrganizationMemberInviteResponseDto,
  })
  @Post('resend-invite')
  async reSendOrganizationInvite(
    @Request() req: RequestWithAuthUser,
    @Body()
    params: OrganizationMemberInviteDto,
    @Param('organizationId') organizationId: string,
  ) {
    return this.organizationMembersService.reSendOrganizationInvite(
      organizationId,
      req.user.userId,
      params,
    );
  }
}
