import {
  Body,
  Controller,
  Post,
  UseFilters,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { BvnVerificationService } from './bvn-verification.service';
import {
  BvnVerificationInitializationDto,
  SendBvnVerificationCodeDto,
  VerifyBvnDto,
} from './dto/bvn.dto';
import { DocumentsVerificationResponseDTO } from './dto/documents-verification-response.dto';
import { KycApiKeyAuthGuard } from '../../../core/guards/kyc-apikey-auth.guard';
import { HttpExceptionFilter } from '../common/filters/http-error.filter';
import { ResponseInterceptor } from '../common/filters/response.filter';

@ApiBearerAuth()
@ApiTags('KYC documents-verifications(BVN)')
@Controller('bvn-verification')
@UseGuards(KycApiKeyAuthGuard)
@UseFilters(new HttpExceptionFilter())
@UseInterceptors(new ResponseInterceptor())
export class BvnVerificationController {
  constructor(private bvnVerificationService: BvnVerificationService) { }

  @ApiOperation({ description: 'Initiate customer bvn verification' })
  @ApiBody({ type: BvnVerificationInitializationDto })
  @ApiCreatedResponse({
    type: DocumentsVerificationResponseDTO,
    description: 'Initiate customer bvn verification response.',
  })
  @Post('/initiate')
  initiateBvnVerfication(@Body() body: BvnVerificationInitializationDto) {
    return this.bvnVerificationService.initiateBvnVerification(body);
  }

  @ApiOperation({ description: 'Send bvn verification to customer.' })
  @ApiBody({ type: BvnVerificationInitializationDto })
  @ApiOkResponse({
    type: DocumentsVerificationResponseDTO,
    description: 'Send bvn verification to customer response.',
  })
  @Post('/send-code')
  sendVerificationCode(@Body() body: SendBvnVerificationCodeDto) {
    return this.bvnVerificationService.sendVerificationCode(body);
  }

  @ApiOperation({
    description: 'Verify customer bvn with code sent to the customer.',
  })
  @ApiBody({ type: VerifyBvnDto })
  @ApiOkResponse({
    type: DocumentsVerificationResponseDTO,
    description: 'Verify customer bvn with code sent to the customer response.',
  })
  @Post('/verify')
  verifyBvn(@Body() body: VerifyBvnDto) {
    return this.bvnVerificationService.verifyBvn(body);
  }
}
