import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  UseFilters,
  UseInterceptors,
} from '@nestjs/common';
import { CustomerUpgradeService } from './customer-upgrade.service';
import {
  CreateCustomerTier1UpgradeDto,
  CreateCustomerTier2UpgradeDto,
  CreateCustomerTier3BussinessUpgradeDto,
  CreateCustomerTier3PersonalUpgradeDto,
  CreateCustomerUpgrateNonLinearDto,
} from './dto/create-customer-upgrade.dto';
import { UpdateCustomerUpgradeDto } from './dto/update-customer-upgrade.dto';
import {
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  CreateCustomerUpgradeResponseDTO,
  GetCustomerUpgradesResponseDTO,
} from './dto/customer-upgrade-response.dto';
import { KycApiKeyAuthGuard } from '../../../core/guards/kyc-apikey-auth.guard';
import { PaginationQueryDTO } from '../common/pagination';
import { HttpExceptionFilter } from '../common/filters/http-error.filter';
import { ResponseInterceptor } from '../common/filters/response.filter';
import { TIER } from 'src/core/types/enums/kyc.service.enums';

@ApiBearerAuth()
@ApiTags('KYC customer-upgrade')
@Controller('customer-upgrade')
@UseGuards(KycApiKeyAuthGuard)
@UseFilters(new HttpExceptionFilter())
@UseInterceptors(new ResponseInterceptor())
export class CustomerUpgradeController {
  constructor(
    private readonly customerUpgradeService: CustomerUpgradeService,
  ) { }

  @ApiOperation({
    description: 'Create tier 1 upgrade request for a customer account',
  })
  @ApiBody({
    type: CreateCustomerTier1UpgradeDto,
  })
  @ApiCreatedResponse({
    type: CreateCustomerUpgradeResponseDTO,
    description:
      'Create tier 1 upgrade request for a customer account response.',
  })
  @Post('tier1')
  createTier1Upgrade(
    @Body() createCustomerTier1UpgradeDto: CreateCustomerTier1UpgradeDto,
  ) {
    return this.customerUpgradeService.createCustomerTier1Upgrade(
      createCustomerTier1UpgradeDto,
    );
  }

  @ApiOperation({
    description: 'Create tier 2 upgrade request for a customer account',
  })
  @ApiBody({
    type: CreateCustomerTier2UpgradeDto,
  })
  @ApiCreatedResponse({
    type: CreateCustomerUpgradeResponseDTO,
    description:
      'Create tier 2 upgrade request for a customer account response.',
  })
  @Post('tier2')
  createTier2Upgrade(
    @Body() createCustomerTier2UpgradeDto: CreateCustomerTier2UpgradeDto,
  ) {
    return this.customerUpgradeService.createCustomerTier2Upgrade(
      createCustomerTier2UpgradeDto,
    );
  }

  @ApiOperation({
    description:
      'Create tier 3 upgrade request for customer with personal account type. Note: the customer account must have been upgraded to tier 2 already before hitting this endpoint.',
  })
  @ApiBody({
    type: CreateCustomerTier3PersonalUpgradeDto,
  })
  @ApiCreatedResponse({
    type: CreateCustomerUpgradeResponseDTO,
    description:
      'Create tier 3 upgrade request for customer with personal account type response.',
  })
  @Post('tier3/personal')
  createTier3PersonalUpgrade(
    @Body()
    createCustomerTier3PersonalUpgradeDto: CreateCustomerTier3PersonalUpgradeDto,
  ) {
    return this.customerUpgradeService.createCustomerTier3PersonalUpgrade(
      createCustomerTier3PersonalUpgradeDto,
    );
  }

  @ApiOperation({
    description:
      'Create tier 3 upgrade request for customer with business account type. Note: the customer account must have been upgraded to tier 2 already before hitting this endpoint.',
  })
  @ApiBody({
    type: CreateCustomerTier3BussinessUpgradeDto,
  })
  @ApiCreatedResponse({
    type: CreateCustomerUpgradeResponseDTO,
    description:
      'Create tier 3 upgrade request for customer with business account type response.',
  })
  @Post('tier3/bussiness')
  createTier3BussinessUpgrade(
    @Body()
    createCustomerTier3BussinessUpgradeDto: CreateCustomerTier3BussinessUpgradeDto,
  ) {
    return this.customerUpgradeService.createCustomerTier3BussinessUpgrade(
      createCustomerTier3BussinessUpgradeDto,
    );
  }

  @ApiOperation({
    description: 'Create any tier upgrade request for a customer account',
  })
  @ApiBody({
    type: CreateCustomerUpgrateNonLinearDto,
  })
  @ApiCreatedResponse({
    type: CreateCustomerUpgradeResponseDTO,
    description:
      'Create any tier upgrade request for a customer account response.',
  })
  @Post('non-linear')
  createUpgradeNonLinear(
    @Body()
    createCustomerUpgrateNonLinearDto: CreateCustomerUpgrateNonLinearDto,
  ) {
    return this.customerUpgradeService.createCustomerUpgradeNonLinear(
      createCustomerUpgrateNonLinearDto,
    );
  }

  @ApiOperation({
    description: 'Get paginated list of customer upgrade requests.',
  })
  @ApiResponse({
    status: 200,
    type: GetCustomerUpgradesResponseDTO,
    description: 'Get paginated list of customer upgrade requests response.',
  })
  @Get()
  findAll(@Query() paginationQueryDto: PaginationQueryDTO) {
    return this.customerUpgradeService.findAll(paginationQueryDto);
  }

  @ApiOperation({
    description: 'Get a customer upgrade request by id.',
  })
  @ApiResponse({
    status: 200,
    type: CreateCustomerUpgradeResponseDTO,
    description: 'Get a customer upgrade request by id response.',
  })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.customerUpgradeService.findOne(id);
  }

  @ApiOperation({
    description: 'Get approved customer tier by customer reference.',
  })
  @ApiResponse({
    status: 200,
    type: String,
    description: 'Get approved customer tier by customer reference response.',
  })
  @Get('tier/:customer_reference')
  getApprovedCustomerTier(@Param('customer_reference') customerReference: string) {
    return this.customerUpgradeService.getApprovedCustomerTier(customerReference);
  }

  @ApiOperation({
    description: 'Update customer upgrade request status by id.',
  })
  @ApiBody({ type: UpdateCustomerUpgradeDto })
  @ApiResponse({
    status: 200,
    type: CreateCustomerUpgradeResponseDTO,
    description: 'Update customer upgrade request status by id response.',
  })
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateCustomerUpgradeDto: UpdateCustomerUpgradeDto,
  ) {
    return this.customerUpgradeService.update(id, updateCustomerUpgradeDto);
  }
}
