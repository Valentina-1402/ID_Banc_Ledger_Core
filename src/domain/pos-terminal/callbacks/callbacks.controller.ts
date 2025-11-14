import { Post, Body, Controller, UseFilters } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import {
  StandardResponseDto,
  successResponse,
} from 'src/core/http/responses/common.response';
import { CallbackDto } from '../dto';
import { PosTransactionService } from '../pos-transaction/pos-transaction.service';

@ApiTags('callbacks')
@UseFilters(BaseAppExceptionsFilter)
@Controller('callbacks')
export class CallbacksController {
  constructor(private readonly postTerminalService: PosTransactionService) {}

  @Post('/pos-processor/one')
  async paymentProcessorOne(@Body() body: CallbackDto): Promise<
    Promise<
      StandardResponseDto<{
        status: string;
      }>
    >
  > {
    try {
      await this.postTerminalService.handlePosCallback({
        paymentProcessorName: 'Process One',
        rrn: body.rrn ?? '000000000',
        terminalId: body.terminalId,
        cardPan: body.cardPan,
        amount: body.amount,
        transactionRef: body.transactionRef,
        date: body.transactionDate,
        status: body.status,
        payload: body,
      });

      return successResponse({
        status: 'success',
      });
    } catch (e) {
      // return successResponse({
      //   status: 'failed',
      //   message: e.message,
      // });

      throw e;
    }
  }
}
