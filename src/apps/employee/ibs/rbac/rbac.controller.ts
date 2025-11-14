import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseFilePipeBuilder,
  Post,
  Put,
  Query,
  UploadedFile,
  UseFilters,
  UseInterceptors,
  Request,
  Patch,
  Req,
  RawBodyRequest,
} from '@nestjs/common';
import {
  ApiBasicAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import {
  AssignWalletPrivilegeToIbsUserDTO,
  CompleteIbsOrganizationMemberInvitationDto,
  InviteIbsOrganizationMemberDto,
 RegisterIbsOrganizationDto,
 UpdateUserWalletPrivilegeToIbsUserDTO,
 assignUserToRoleDTO,
} from '../dto/ibs-organization.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { RoleBasedAccessControlService } from './rbac.service';
import { OrganizationService } from 'src/domain/organization/organization.service';
import { OrganizationMemberService } from 'src/domain/organization/members/organization-members.service';
import { successResponse } from 'src/core/http/responses/common.response';
import { diskStorage } from 'multer';
import { CustomUploadFileTypeValidator } from 'src/domain/kyc-service/common/validator';
import { VALID_IMAGE_UPLOADS_MIME_TYPES } from 'src/core/constants';
import { FilterQueryOrder } from 'src/core/types/types';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { RequestWithDevice } from 'src/core/types/models/device.representation';
import { AddOrganizationMemberDto } from 'src/domain/organization/dto/create-organization.dto';
import {DeviceCheck} from '../decorator/ibs.decorator'
import { IBS_ROLE_PRIVILEGE_STATUS, IBS_USER_TYPE, userType } from 'src/core/types/enums';
import { ibsUserPermissionDTO } from '../dto/ibs-user.dto';

interface Permission {
  userPrivilegeId: string;
  privilegeId: string;
  status: IBS_ROLE_PRIVILEGE_STATUS;
}

interface PermissionRequestBody {
  privileges: Permission[];
}

@Controller('app/employee/ibs')
@UseFilters(BaseAppExceptionsFilter)
@ApiTags('app/employee/ibs')
@ApiSecurity({
  'x-api-key': [],
})
export class RbacController {
  constructor(
    private readonly roleBasedAccessControlService: RoleBasedAccessControlService
  ) {}

  @Post('/rbac/:ibsUserId')
  @ApiParam({
    type: String,
    name: 'ibsUserId',
  })
  @ApiBody({
    type: assignUserToRoleDTO,
    description: 'Assign User to Role',
  })
  async assignUserToRole(
    @Param('ibsUserId') ibsUserId: string,
    @Body() body: assignUserToRoleDTO,
    ) {

    const user = await this.roleBasedAccessControlService.assignUserToRolePrivilege(ibsUserId, body.role);

    return successResponse(user);
  }

  @Get('/rbac/user-privileges/:ibsUserId')
  @ApiParam({
    type: String,
    name: 'ibsUserId',
  })
  async getUserPrivileges(@Param('ibsUserId') ibsUserId: string) {
    const userPrivileges = await this.roleBasedAccessControlService.getUserPrivileges(ibsUserId);

    return successResponse(userPrivileges);
  }

  @Patch('/rbac/user-privileges/update/:ibsUserId')
  @ApiParam({
    type: String,
    name: 'ibsUserId',
  })
  @ApiBody({
    type: ibsUserPermissionDTO,
    description: 'Update User Permissions',
  })
  async updateUserPrivileges(@Body() body: PermissionRequestBody, @Param('ibsUserId') ibsUserId: string) {

    const resp = await this.roleBasedAccessControlService.updateUserToRolePrivilege(ibsUserId, body)

    return successResponse(resp);
  }

  @Post('/wallet/privileges/:ibsUserId')
  @ApiParam({
    type: String,
    name: 'ibsUserId',
  })
  @ApiBody({
    type: AssignWalletPrivilegeToIbsUserDTO,
    description: 'Assign Wallet Privileges to IBS User',
  })
  async assignWalletPrivilegeToIbsUser(
    @Param('ibsUserId') ibsUserId: string,
    @Body() body: AssignWalletPrivilegeToIbsUserDTO,
    ) {

    const userWalletPrivileges = await this.roleBasedAccessControlService.assignWalletPrivilegeToIbsUser(ibsUserId, body);

    return successResponse(userWalletPrivileges);
  }

  @Get('/rbac/user-wallet-privileges/:ibsUserId')
  @ApiParam({
    type: String,
    name: 'ibsUserId',
  })
  async getUserWalletPrivileges(@Param('ibsUserId') ibsUserId: string) {
    const userPrivileges = await this.roleBasedAccessControlService.getUserWalletPrivileges(ibsUserId);

    return successResponse(userPrivileges);
  }

  @Patch('/wallet/user-privileges/update/:ibsUserId')
  @ApiParam({
    type: String,
    name: 'ibsUserId',
  })
  @ApiBody({
    type: UpdateUserWalletPrivilegeToIbsUserDTO,
    description: 'Update User Wallet Permissions',
  })
  async updateUserWalletPrivileges(@Body() body: UpdateUserWalletPrivilegeToIbsUserDTO, @Param('ibsUserId') ibsUserId: string) {

    const resp = await this.roleBasedAccessControlService.updateUserWalletPrivilege(body, ibsUserId)

    return successResponse(resp);
  }

}
