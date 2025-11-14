import { Body, Controller, Post, UseFilters } from '@nestjs/common';
import { TransactionLimitService } from './transaction-limit.service';
import {
  ApiBearerAuth,
  ApiBasicAuth,
  ApiSecurity,
  ApiTags,
  ApiBody,
  ApiConsumes,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { SetTransactionLimitDto } from './dto';

@ApiBearerAuth()
@ApiBasicAuth()
@ApiSecurity({
  'x-pos-key': [],
  'x-api-key': [],
})
@ApiTags('transaction-limit')
@UseFilters(BaseAppExceptionsFilter)
@Controller('transaction-limit')
export class TransactionLimitController {
  constructor(
    private readonly transactionLimitService: TransactionLimitService,
  ) {}

  @ApiBody({
    type: SetTransactionLimitDto,
  })
  @Post('/set')
  @ApiConsumes('application/json','multipart/form-data')
  async setTransactionLimit(@Body() payload: SetTransactionLimitDto) {
    const resp = await this.transactionLimitService.setTransactionLimit(
      payload,
    );

    return resp;
  }
}
