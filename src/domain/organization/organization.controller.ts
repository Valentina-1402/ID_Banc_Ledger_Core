import {
  Controller,
  Get,
  Request,
  Post,
  Param,
  Body,
  Put,
  Delete,
  Query,
  UseFilters,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBasicAuth,
  ApiBody,
  ApiParam,
  ApiResponse,
  ApiTags,
  ApiQuery,
} from '@nestjs/swagger';
import {
  successResponse,
  StandardResponseDto,
} from '../../core/http/responses/common.response';
import {
  ApiKeyResponse,
  ApiKeysResponse,
} from '../../core/http/responses/models/api-key.response';
import { OrganizationResponse } from '../../core/http/responses/models/organization.response';
import {
  AppInputException,
  BaseAppExceptionsFilter,
} from '../../core/exceptions';
import { ApiKeyService } from '../api-key/api-key.service';
import {
  CreateApiKeyDto,
  CreateOrganizationDto,
  UpdateOrganizationDto,
  VerifyOrganizationDto,
} from './dto/organization.dto';
import { OrganizationService } from './organization.service';
import { RequestWithAuthUser } from '../../core/types/models/auth.representation';
import { OrganizationMemberAcceptInviteDto } from './dto/create-organization.dto';
import { RequestWithUser } from 'src/core/types/models/user.representation';
import { OrganizationMemberService } from './members/organization-members.service';
import { ResolvedUserResponse } from 'src/core/http/responses/models/qr-resolver.response';
import { EntityType } from 'src/core/types/enums';

@Controller('organization')
@ApiBearerAuth()
@ApiBasicAuth()
@ApiTags('organizations')
@UseFilters(BaseAppExceptionsFilter)
export class OrganizationController {
  constructor(
    private readonly apiKeyService: ApiKeyService,
    private readonly organizationService: OrganizationService,
    private readonly organizationMembersService: OrganizationMemberService,
  ) {}

  @Post()
  @ApiBody({
    type: CreateOrganizationDto,
    description: 'Create organization input',
  })
  @ApiResponse({
    type: OrganizationResponse,
  })
  async createOrganization(
    @Request() req: RequestWithAuthUser,
    @Body() body: CreateOrganizationDto,
  ): Promise<StandardResponseDto<OrganizationResponse>> {
    const organization = await this.organizationService.createOrganization(
      body,
      req.user.userId,
    );
    return successResponse(organization);
  }

  @Put(':organizationId/verify')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @ApiBody({
    type: VerifyOrganizationDto,
    description: 'Verify organization input',
  })
  @ApiResponse({
    type: OrganizationResponse,
  })
  async verifyOrganization(
    @Request() req: RequestWithAuthUser,
    @Body() body: VerifyOrganizationDto,
    @Param('organizationId') organizationId: string,
  ) {
    const org = await this.organizationService.verifyOrganization(
      body,
      organizationId,
      req.user.userId,
    );
    return successResponse(org);
  }

  @Put(':organizationId')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @ApiBody({
    type: UpdateOrganizationDto,
    description: 'Update organization input',
  })
  @ApiResponse({
    type: OrganizationResponse,
  })
  async updateOrganization(
    @Request() req: RequestWithAuthUser,
    @Body() body: UpdateOrganizationDto,
    @Param('organizationId') organizationId: string,
  ): Promise<StandardResponseDto<OrganizationResponse>> {
    const organization = await this.organizationService.updateOrganization(
      body,
      organizationId,
      req.user.userId,
    );
    return successResponse(organization);
  }

  @Get()
  async getOrganizations(
    @Request() req: RequestWithAuthUser,
  ): Promise<StandardResponseDto<OrganizationResponse[]>> {
    const user = req.user;
    const organizations = await this.organizationService.findByOwner(
      user.userId,
    );

    return successResponse(organizations);
  }

  @Get(':organizationId')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  async getOrganization(
    @Request() req: RequestWithAuthUser,
    @Param('organizationId') organizationId: string,
  ): Promise<StandardResponseDto<OrganizationResponse>> {
    const organization = await this.organizationService.findOneOrganization(
      organizationId,
      req.user.userId,
    );

    return successResponse(organization);
  }

  @Get('apikey/:organizationId')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  async apiKey(
    @Request() req: RequestWithAuthUser,
    @Param('organizationId') organizationId: string,
  ): Promise<StandardResponseDto<ApiKeysResponse>> {
    const keys = await this.apiKeyService.getApiKeys({
      organizationId,
    });

    return successResponse(keys);
  }

  @Post('apikey/generate')
  @ApiResponse({
    type: ApiKeyResponse,
  })
  @ApiBody({
    type: CreateApiKeyDto,
  })
  async regenerateApiKey(
    @Request() req: RequestWithAuthUser,
    @Body() body: CreateApiKeyDto,
  ): Promise<StandardResponseDto<ApiKeyResponse>> {
    if (req.user.context) {
      throw new AppInputException('API key generation is not supported!!!');
    }
    const keys = await this.apiKeyService.reGenerateApiKey(body);

    return successResponse(keys);
  }

  @ApiParam({
    type: String,
    name: 'entityType',
    example: EntityType.USER,
  })
  @ApiQuery({
    type: String,
    name: 'userCode',
  })
  @ApiResponse({
    type: ResolvedUserResponse,
  })
  @Get('resolve/entity/:entityType')
  async resolveEntity(
    @Param('entityType') entityType: string,
    @Query() query: object,
  ) {
    const entity = await this.organizationService.resolveEntity(
      entityType,
      query,
    );

    return successResponse(entity);
  }

  @Get(':organizationId/qr-code')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  async getOrganizationQrCode(
    @Request() req: RequestWithAuthUser,
    @Param('organizationId') organizationId: string,
  ) {
    const qrCode = await this.organizationService.getOrganizationQrCode(
      organizationId,
    );

    return successResponse(qrCode);
  }

  @ApiResponse({
    type: Boolean,
  })
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @Delete(':organizationId')
  async deleteOrganization(
    @Request() req: RequestWithAuthUser,
    @Param('organizationId') organizationId: string,
  ) {
    await this.organizationService.deleteAnOrganization(
      organizationId,
      req.user.userId,
    );
    return successResponse(true, { message: 'organization deleted' });
  }

  @ApiBody({
    type: OrganizationMemberAcceptInviteDto,
    description: 'accept organization invite',
  })
  @Post('invite/accept')
  async acceptOrganizationInvite(
    @Request() req: RequestWithUser,
    @Body() params: OrganizationMemberAcceptInviteDto,
  ) {
    return this.organizationMembersService.acceptOrganizationInvite(
      params.token,
      req.user.userId,
    );
  }
}
