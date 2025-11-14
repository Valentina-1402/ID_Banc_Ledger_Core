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
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { KycGenerateApiKeyDTO } from '../../api-key/dtos/kyc-generate-apikey.dto';
import { KycApiKeyGeneratorService } from '../../api-key/kyc-apikey-generator.service';
import { HttpExceptionFilter } from '../common/filters/http-error.filter';
import { ResponseInterceptor } from '../common/filters/response.filter';
import { Public } from '../../../core/http/decorators/kyc-is-public.decorators';
import { KycApiKeyAuthGuard } from 'src/core/guards/kyc-apikey-auth.guard';
import { KycGenerateApiKeyResponseDto } from 'src/domain/api-key/dtos/kyc-apikey-generator-response.dto';

@ApiBearerAuth()
@ApiTags('KYC Apikey-Generator')
@Controller('apikey-generator')
@UseGuards(KycApiKeyAuthGuard)
@UseFilters(new HttpExceptionFilter())
@UseInterceptors(new ResponseInterceptor())
export class ApiKeyGeneratorController {
  constructor(private apikeyGeneratorService: KycApiKeyGeneratorService) { }

  @Public()
  @ApiOperation({
    description: 'Generate an api-key for authenticating kyc request.',
  })
  @ApiBody({
    type: KycGenerateApiKeyDTO,
  })
  @ApiCreatedResponse({
    type: KycGenerateApiKeyResponseDto,
    description: 'Generate an api-key for authenticating kyc request response.',
  })
  @Post('/generate')
  generateApiKey(@Body() body: KycGenerateApiKeyDTO) {
    return this.apikeyGeneratorService.generateApiKey(body);
  }
}
