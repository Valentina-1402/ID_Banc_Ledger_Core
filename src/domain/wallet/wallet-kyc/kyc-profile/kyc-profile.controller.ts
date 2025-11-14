import { Body, Controller, Get, Param, Post, Query, UseFilters, UseInterceptors } from "@nestjs/common";
import { ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger";
import { BaseAppExceptionsFilter } from "src/core/exceptions";
import { SentryInterceptor } from "src/sentry.interceptor";
import { KycProfileService } from "./kyc-profile.service";
import { ConfirmAddressVerificationDto, CreateOrganizationKycProfileDto, CreateUserKycProfileDto, UpgradeUserKycProfileDto } from "./dto";
import { VerificationResponseDto } from "../qore-id/dto";
import { successResponse } from "src/core/http/responses/common.response";

@ApiTags('ID Banc KYC Profile')
@Controller('wallet/kyc-profile')
@UseInterceptors(SentryInterceptor)
@UseFilters(BaseAppExceptionsFilter)
export class KycProfileController {
  constructor(private readonly kycProfileService: KycProfileService) {}

  @Post('/create-customer-profile')
  @ApiBody({
    type: CreateUserKycProfileDto,
    description: 'Create customer profile (Tier one)',
  })
  @ApiOperation({
    summary: 'Create customer profile (Tier one)',
    description: 'Create customer profile (Tier one)',
  })
  @ApiResponse({
    type: VerificationResponseDto,
  })
  async createCustomerProfile(@Body() data: CreateUserKycProfileDto) {
    const response = await this.kycProfileService.createUserKycProfile(data);
    return successResponse(response);
  }

  @Post('/upgrade-customer-profile')
  @ApiBody({
    type: UpgradeUserKycProfileDto,
    description: 'Upgrade customer profile (Tier two and Tier three)',
  })
  @ApiOperation({
    summary: 'Upgrade customer profile (Tier two and Tier three)',
    description: 'Upgrade customer profile (Tier two and Tier three)',
  })
  @ApiResponse({
    type: VerificationResponseDto,
  })
  async upgradeCustomerProfile(@Body() data: UpgradeUserKycProfileDto) {
    const response = await this.kycProfileService.upgradeUserKycProfile(data);
    return successResponse(response);
  }

  @Post('/create-organization-profile')
  @ApiBody({
    type: CreateOrganizationKycProfileDto,
    description: 'Create organization profile (Tier three)',
  })
  @ApiOperation({
    summary: 'Create organization profile (Tier three)',
    description: 'Create organization profile (Tier three)',
  })
  @ApiResponse({
    type: VerificationResponseDto,
  })
  async createOrganizationProfile(@Body() data: CreateOrganizationKycProfileDto) {
    const response = await this.kycProfileService.createOrganizationKycProfile(data);
    return successResponse(response);
  }

  @Get('/get-customer-profile/:userId')
  @ApiParam({
    name: 'userId',
    description: 'User ID',
    required: true,
    type: String,
  })
  @ApiOperation({
    summary: 'Get customer current wallet profile level',
    description: 'Get customer current wallet profile level',
  })
  async getCustomerProfile(@Param('userId') userId: string) {
    const response = await this.kycProfileService.getUserKycProfileByUserId(userId);
    return successResponse(response);
  }

  @Get('/get-organization-profile/:organizationId')
  @ApiParam({
    name: 'organizationId',
    description: 'Organization ID',
    required: true,
    type: String,
  })
  @ApiOperation({
    summary: 'Get organization current wallet profile level',
    description: 'Get organization current wallet profile level',
  })
  async getOrganizationProfile(@Param('organizationId') organizationId: string, @Param('walletId') walletId: string) {
    const response = await this.kycProfileService.getOrganizationKycProfile({
        organizationId,
    });
    return successResponse(response);
  }

  @Get('/reconfirm-address-verification')
  @ApiOperation({
    summary: 'Reconfirm address verification',
    description: 'Reconfirm address verification',
  })
  async reconfirmAddressVerification(@Query() query: ConfirmAddressVerificationDto) {
    const response = await this.kycProfileService.reConfirmAddressVerification(query);
    return successResponse(response);
  }
}