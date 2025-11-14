/* eslint-disable @typescript-eslint/no-explicit-any */
import { Body, Controller, Get, Param, Post, Req, UseFilters, UseGuards, UseInterceptors } from "@nestjs/common";
import { ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger";
import { QoreIdService } from "./qore-id.service";
import { successResponse } from "src/core/http/responses/common.response";
import { VerificationResponseDto, VerifyAddressDto, VerifyBvnDto, VerifyLicenseDto, VerifyNinDto, VerifyPassportDto, VerifyVNinDto, VerifyVoterCardDto } from "./dto";
import { BaseAppExceptionsFilter } from "src/core/exceptions";
import { SentryInterceptor } from "src/sentry.interceptor";
import { KycApiKeyAuthGuard } from "src/core/guards/kyc-apikey-auth.guard";

@ApiTags('ID Banc Instant KYC')
@Controller('idbanc-instant-kyc')
@UseGuards(KycApiKeyAuthGuard)
@UseInterceptors(SentryInterceptor)
@UseFilters(BaseAppExceptionsFilter)
export class QoreIdController {
    constructor(private readonly qoreIdService: QoreIdService) {}

    @Post('/verify-bvn')
    @ApiBody({
        type: VerifyBvnDto,
    })
    @ApiResponse({
        status: 200,
        description: 'BVN Verification Response',
        type: VerificationResponseDto,
    })
    @ApiOperation({
        summary: 'Verify BVN',
        description: 'Verify BVN of a customer',
    })
    async verifyBvn(@Body() data: VerifyBvnDto) {
        const response = await this.qoreIdService.verifyBvn(data);
        return successResponse(response);
    }

    @Post('/verify-virtal-nin')
    @ApiBody({
        type: VerifyVNinDto,
    })
    @ApiResponse({
        status: 200,
        description: 'Virtual NIN Verification Response',
        type: VerificationResponseDto,
    })
    @ApiOperation({
        summary: 'Verify Virtual NIN',
        description: 'Verify Virtual NIN of a customer',
    })
    async verifyVirtualNin(@Body() data: VerifyVNinDto) {
        const response = await this.qoreIdService.verifyVirtualNin(data);
        return successResponse(response);
    }

    @Post('/verify-nin') 
    @ApiBody({
        type: VerifyNinDto,
    })
    @ApiResponse({
        status: 200,
        description: 'NIN Verification Response',
        type: VerificationResponseDto,
    })
    @ApiOperation({
        summary: 'Verify NIN',
        description: 'Verify NIN of a customer',
    })
    async verifyNin(@Body() data: VerifyNinDto) {
        const response = await this.qoreIdService.verifyNin(data);
        return successResponse(response);
    }

    @Post('/verify-driver-license')
    @ApiBody({
        type: VerifyLicenseDto,
    })
    @ApiResponse({
        status: 200,
        description: 'Driver License Verification Response',
        type: VerificationResponseDto,
    })
    @ApiOperation({
        summary: 'Verify Driver License',
        description: 'Verify Driver License of a customer',
    })
    async verifyDriverLicense(@Body() data: VerifyLicenseDto) {
        const response = await this.qoreIdService.verifyDriversLicense(data);
        return successResponse(response);
    }

    @Post('/verify-passport')
    @ApiBody({
        type: VerifyPassportDto,
    })
    @ApiResponse({
        status: 200,
        description: 'Nigerian Passport Verification Response',
        type: VerificationResponseDto,
    })
    @ApiOperation({
        summary: 'Verify Nigerian Passport',
        description: 'Verify Nigerian Passport of a customer',
    })
    async verifyPassport(@Body() data: VerifyPassportDto) {
        const response = await this.qoreIdService.verifyPassport(data);
        return successResponse(response);
    }

    @Post('/verify-voters-card')
    @ApiBody({
        type: VerifyVoterCardDto,
    })
    @ApiResponse({
        status: 200,
        description: 'Voters Card Verification Response',
        type: VerificationResponseDto,
    })
    @ApiOperation({
        summary: 'Verify Nigerian Voters Card',
        description: 'Verify Nigerian Voters Card of a customer',
    })
    async verifyVotersCard(@Body() data: VerifyVoterCardDto) {
        const response = await this.qoreIdService.verifyVotersCard(data);
        return successResponse(response);
    }

    @Post('/verify-address')
    @ApiBody({
        type: VerifyAddressDto,
    })
    @ApiResponse({
        status: 200,
        description: 'Physical Address Verification Response',
        type: VerificationResponseDto,
    })
    @ApiOperation({
        summary: 'Verify Customer Physical Address',
        description: 'This process gets completed in 24/48 hours',
    })
    async verifyAddress(@Body() data: VerifyAddressDto) {
        const response = await this.qoreIdService.verifyAddress(data);
        return successResponse(response);
    }

    @Post('/webhook')
    @ApiOperation({
        summary: 'Webhook Endpoint',
        description: 'This endpoint is used to receive webhooks from QoreID to IDBanc Instant KYC',
    })
    async webhook(@Body() data: any, @Req() req: Request) {
        const signature = req.headers.get('x-verifyme-signature');
        if (!signature) return;
        const response = await this.qoreIdService.webhook(signature, data);
        return successResponse(response);
    }

    @Get('/check-address-status/:customerReference')
    @ApiParam({
        name: 'customerReference',
        description: 'The unique identifier of the customer',
        required: true,
        type: String,
    })
    @ApiResponse({
        status: 200,
        description: 'Physical Address Verification Response',
        type: VerificationResponseDto,
    })
    @ApiOperation({
        summary: 'Checks Customer Physical Address Status',
        description: 'This returns the status of the physical address verification process',
    })
    async checkAddressStatus(@Param('customerReference') customerReference: string) {
        const response = await this.qoreIdService.checkAddressStatus(customerReference);
        return successResponse(response);
    }
}