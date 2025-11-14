import {
  Controller,
  Post,
  Body,
  UseGuards,
  UseFilters,
  UseInterceptors,
} from '@nestjs/common';
import { DocumentsVerificationsService } from './documents-verifications.service';
import {
  AccountNumberVerificationDto,
  AddressVerificationDto,
  BvnSeamfixVerificationDto,
  CacVerificationDto,
  CompanyShareholderVerificationDto,
  DriverLicenseVerificationDto,
  GetUserAccountsWithBvnOrPhone,
  InternationalPassportVerificationDto,
  LivenessCheckSeamfixVerificationDto,
  NinOrVninVerificationDto,
  NinSeamfixVerificationDto,
  TaxIdentificationNumberVerificationDto,
  VNinSeamfixVerificationDto,
} from './dto/create-documents-verification.dto';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { DocumentsVerificationResponseDTO } from './dto/documents-verification-response.dto';
import { KycApiKeyAuthGuard } from '../../../core/guards/kyc-apikey-auth.guard';
import { HttpExceptionFilter } from '../common/filters/http-error.filter';
import { ResponseInterceptor } from '../common/filters/response.filter';

@ApiBearerAuth()
@ApiTags('KYC documents-verifications')
@Controller('documents-verifications')
@UseGuards(KycApiKeyAuthGuard)
@UseFilters(new HttpExceptionFilter())
@UseInterceptors(new ResponseInterceptor())
export class DocumentsVerificationsController {
  constructor(
    private readonly documentsVerificationsService: DocumentsVerificationsService,
  ) {}

  @ApiOperation({
    description: 'Verify customer cac document.',
  })
  @ApiBody({ type: CacVerificationDto })
  @ApiOkResponse({
    type: DocumentsVerificationResponseDTO,
    description: 'Verify customer cac document response.',
  })
  @Post('/cac')
  verifyCac(@Body() body: CacVerificationDto) {
    return this.documentsVerificationsService.verifyCac(body);
  }

  @ApiOperation({
    description: 'Verify customer shareholder detail.',
  })
  @ApiBody({ type: CompanyShareholderVerificationDto })
  @ApiOkResponse({
    type: DocumentsVerificationResponseDTO,
    description: 'Verify customer shareholder detail rsponse.',
  })
  @Post('/company-shareholder/verification')
  verifyCompanyShareHolderDetails(
    @Body() body: CompanyShareholderVerificationDto,
  ) {
    return this.documentsVerificationsService.verifyCompanyShareHolderDetails(
      body,
    );
  }

  @ApiOperation({
    description: 'Retrieve customer bank accounts.',
  })
  @ApiBody({ type: GetUserAccountsWithBvnOrPhone })
  @ApiOkResponse({
    type: DocumentsVerificationResponseDTO,
    description: 'Retrieve customer bank accounts.',
  })
  @Post('/get-user-accounts-360view')
  getUserAccountsWithBvnOrPhone(@Body() body: GetUserAccountsWithBvnOrPhone) {
    return this.documentsVerificationsService.getUserAccountsWithBvnOrPhone(
      body,
    );
  }

  @ApiOperation({
    description: 'Verify customer address.',
  })
  @ApiBody({ type: AddressVerificationDto })
  @ApiOkResponse({
    type: DocumentsVerificationResponseDTO,
    description: 'Verify customer address response.',
  })
  @Post('address-verification')
  verifyUserAddress(@Body() body: AddressVerificationDto) {
    return this.documentsVerificationsService.verifyUserAddress(body);
  }

  @ApiOperation({
    description: 'Verify customer international passport.',
  })
  @ApiBody({ type: InternationalPassportVerificationDto })
  @ApiOkResponse({ type: DocumentsVerificationResponseDTO })
  @Post('/international-passport-verification')
  verifyInternationalPassport(
    @Body() body: InternationalPassportVerificationDto,
  ) {
    return this.documentsVerificationsService.verifyInternationalPassport(body);
  }

  @ApiOperation({
    description: 'Verify customer tax identification number.',
  })
  @ApiBody({ type: TaxIdentificationNumberVerificationDto })
  @ApiOkResponse({
    type: DocumentsVerificationResponseDTO,
    description: 'Verify customer tax identification number response.',
  })
  @Post('/tax-identification-number-verification')
  verifyTaxIdentificationNumber(
    @Body() body: TaxIdentificationNumberVerificationDto,
  ) {
    return this.documentsVerificationsService.verifyTaxIdentificationNumber(
      body,
    );
  }

  @ApiOperation({
    description: 'Verify customer driving lincense.',
  })
  @ApiBody({ type: DriverLicenseVerificationDto })
  @ApiOkResponse({
    type: DocumentsVerificationResponseDTO,
    description: 'Verify customer driving lincense response.',
  })
  @Post('/driver-license-verification')
  verifyDriverLicense(@Body() body: DriverLicenseVerificationDto) {
    return this.documentsVerificationsService.verifyDriverLicense(body);
  }

  @ApiOperation({
    description: 'Verify customer nin or vnin.',
  })
  @ApiBody({ type: NinOrVninVerificationDto })
  @ApiOkResponse({
    type: DocumentsVerificationResponseDTO,
    description: 'Verify customer nin or vnin response.',
  })
  @Post('/nin-or-vnin-verification')
  verifyNinOrVnin(@Body() body: NinOrVninVerificationDto) {
    return this.documentsVerificationsService.verifyNinOrVnin(body);
  }

  @ApiOperation({
    description: 'Verify customer nin with seamfix api.',
  })
  @ApiBody({ type: NinSeamfixVerificationDto })
  @ApiOkResponse({
    type: DocumentsVerificationResponseDTO,
    description: 'Verify customer nin with seamfix api response.',
  })
  @Post('/nin/seamfix')
  verifyNinWithSeamfix(@Body() body: NinSeamfixVerificationDto) {
    return this.documentsVerificationsService.verifyNinWithSeamfix(body);
  }

  @ApiOperation({
    description: 'Verify customers virtual nin with seamfix api.',
  })
  @ApiBody({ type: VNinSeamfixVerificationDto })
  @ApiOkResponse({
    type: DocumentsVerificationResponseDTO,
    description: 'Verify customer virtual nin with seamfix api response.',
  })
  @Post('/vnin/seamfix')
  verifyVNinWithSeamfix(@Body() body: VNinSeamfixVerificationDto) {
    return this.documentsVerificationsService.verifyVNinWithSeamfix(body);
  }

  @ApiOperation({
    description: 'Verify customer image liveness with seamfix api.',
  })
  @ApiBody({ type: LivenessCheckSeamfixVerificationDto })
  @ApiOkResponse({
    type: DocumentsVerificationResponseDTO,
    description: 'Verify customer image liveness with seamfix api response.',
  })
  @Post('/livenes-check/seamfix')
  verifyImageLivenessWithSeamfix(
    @Body() body: LivenessCheckSeamfixVerificationDto,
  ) {
    return this.documentsVerificationsService.verifyImageLivenessWithSeamfix(
      body,
    );
  }

  @ApiOperation({
    description: 'Verify customer bvn with seamfix api.',
  })
  @ApiBody({ type: BvnSeamfixVerificationDto })
  @ApiOkResponse({
    type: DocumentsVerificationResponseDTO,
    description: 'Verify customer bvn with seamfix api response.',
  })
  @Post('/bvn/seamfix')
  verifyBvnWithSeamfix(@Body() body: BvnSeamfixVerificationDto) {
    return this.documentsVerificationsService.verifyBvnWithSeamfix(body);
  }

  @ApiOperation({
    description: 'Verify customer account numbber.',
  })
  @ApiBody({ type: AccountNumberVerificationDto })
  @ApiOkResponse({
    type: DocumentsVerificationResponseDTO,
    description: 'Verify customer account numbber response.',
  })
  @Post('/account-number-verification')
  verifyAccountNumber(@Body() body: AccountNumberVerificationDto) {
    return this.documentsVerificationsService.verifyAccountNumber(body);
  }
}
