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
  CompleteIbsOrganizationMemberInvitationDto,
  InviteIbsOrganizationMemberDto,
 RegisterIbsOrganizationDto,
} from '../dto/ibs-organization.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { IbsOrganizationService } from './organization.service';
import { OrganizationService } from 'src/domain/organization/organization.service';
import { IbsUserDeviceService } from '../device/device.service';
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
import { ibsUserDeviceStatusDTO } from '../dto/ibs-user.dto';


@Controller('app/employee/ibs')
@UseFilters(BaseAppExceptionsFilter)
@ApiTags('app/employee/ibs')
@ApiSecurity({
  'x-api-key': [],
})
export class IbsOrganizationController {
  constructor(
    private readonly ibsOrgService: IbsOrganizationService,
    private readonly orgService: OrganizationService,
    private readonly ibsUserDeviceService: IbsUserDeviceService,

  ) {}

  @Post('/organization/register')
  @ApiBody({
    type: RegisterIbsOrganizationDto,
    description: 'Register Ibs Organization',
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('logo', {
      preservePath: true,
      storage: diskStorage({ destination: './uploads' }),
    }),
  )
  async registerIbsOrganization(
    @Body() body: RegisterIbsOrganizationDto,
    @DeviceCheck() deviceId: string,
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addValidator(
          new CustomUploadFileTypeValidator({
            fileType: VALID_IMAGE_UPLOADS_MIME_TYPES,
          }),
        )
        .build({
          errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        }),
    )
    logo: Express.Multer.File,
  ) {
    const app = await this.ibsOrgService.registerIbsOrganization(body, logo, deviceId);
    return successResponse(app);
  }

  @Get('organization/:organizationId')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  async getOrganization(@Param('organizationId') organizationId: string) {
    const organization = await this.orgService.findById(organizationId);

    return successResponse(organization);
  }

  @Post('organization-member/invite/:ibsOrganizationId')
  @ApiParam({
    type: String,
    name: 'ibsOrganizationId',
  })
  @ApiBody({
    type: InviteIbsOrganizationMemberDto,
    description: 'Invite Ibs Organization Member',
  })
  async addOrganizationMembers(
    @Param('ibsOrganizationId') ibsOrganizationId: string,
    @Body() body: InviteIbsOrganizationMemberDto,
  ) {
    const members =
      await this.ibsOrgService.inviteOrganizationMember(
        ibsOrganizationId,
        body,
      );
    return successResponse(members);
  }

  @Patch('members/invite/accept/:token')
  @ApiOperation({ description: 'accept organization member invite' })
  @ApiParam({ name: 'token', type: String })
  async acceptOrganizationMemberInvite(@Param('token') token: string) {
    const member = await this.ibsOrgService.acceptInvite(
      token,
    );
    return successResponse(member, {
      message: 'member invite accepted',
    });
  }

  @Patch('members/invite/reject/:token')
  @ApiOperation({ description: 'reject organization member invite' })
  @ApiParam({ name: 'token', type: String })
  async rejectOrganizationMemberInvite(@Param('token') token: string) {
    const member = await this.ibsOrgService.rejectInvite(
      token,
    );
    return successResponse(member, {
      message: 'member invite rejected',
    });
  }

  @Post('organization-member/complete-invite/:memberId')
  @ApiParam({
    type: String,
    name: 'memberId',
  })
  @ApiBody({
    type: CompleteIbsOrganizationMemberInvitationDto,
    description: 'Complete Ibs Organization Member Invitation Registration',
  })
  async completeInvitedMemberRegister(
    @DeviceCheck() deviceId: string,
    @Param('memberId') memberId: string,
    @Body() body: CompleteIbsOrganizationMemberInvitationDto,
  ) {
    const profile =
      await this.ibsOrgService.completeMemberProfile(
        deviceId,
        memberId,
        body,
      );
    return successResponse(profile);
  }

  @Get('member/:memberId')
  @ApiParam({
    type: String,
    name: 'memberId',
  })
  async getMember(@Param('memberId') memberId: string) {
    const member = await this.ibsOrgService.getMemberById(memberId);

    return successResponse(member);
  }

  @Get('devices/:ibsOrgId')
  @ApiParam({
    type: String,
    name: 'ibsOrgId',
  })
  async getDevices(@Param('ibsOrgId') ibsOrgId: string) {
    const devices = await this.ibsUserDeviceService.getOrganizationDevices(ibsOrgId);

    return successResponse(devices);
  }

  @Patch('devices/update/:deviceId')
  @ApiOperation({ description: 'Update Device Status' })
  @ApiParam({ name: 'deviceId', type: String })
  @ApiBody({
    type: ibsUserDeviceStatusDTO,
    description: 'Update Device Status',
  })
  async updateOrganizationDeviceStatus(
    @Param('deviceId') deviceId: string, 
    @Body() body: ibsUserDeviceStatusDTO
    ) {
    const device = await this.ibsUserDeviceService.updateDevice( body.status,
      deviceId,
    );
    return successResponse(device, {
      message: 'Device Status Updated',
    });
  }
}
