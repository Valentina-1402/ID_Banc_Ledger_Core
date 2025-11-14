import {
  Post,
  Body,
  Controller,
  UseFilters,
  Get,
  Query,
  Param,
} from '@nestjs/common';
import { PosTerminalService } from './pos-terminal.service';
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiResponseProperty,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import {
  StandardResponseDto,
  successResponse,
} from 'src/core/http/responses/common.response';
import {
  PaginationQueryDto,
  HttpResourceQuery,
} from 'src/core/utils/paginator/query-dto';
import { SettlementService } from './settlement/settlement.service';
import { PosTransactionService } from './pos-transaction/pos-transaction.service';
import {
  CardBalanceReponseDto,
  CreateSettlementVendorDto,
  DebitCardDto,
  EODSummaryQueryDto,
  GetUserCardResponse,
  GetUserNfcCardsByAccountResponseDto,
  RecordFailedPosTransactionDto,
  RecordPosReceiptPrintActivityDto,
  ResetUserPinDto,
  SetUserPinByAccountNumberDto,
  SetUserPinDto,
  UpdatePosPinDto,
  VerifyPosTransactionDto,
  VerifyPosTransactionResponse,
} from './dto';

@ApiBearerAuth()
@ApiBasicAuth()
@ApiSecurity({
  'x-pos-key': [],
  'x-api-key': [],
})
@Controller('pos-terminal')
@ApiTags('pos-terminal')
@UseFilters(BaseAppExceptionsFilter)
export class PosTerminalController {
  constructor(
    private readonly postTerminalService: PosTerminalService,
    private readonly settlementService: SettlementService,
    private readonly posTransactionService: PosTransactionService,
  ) {}

  @Get('/transactions/:ownerId')
  async listTransactions(
    @Query() query: PaginationQueryDto,
    @Param('ownerId') ownerId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.posTransactionService.listUserPosTransactions({
      ownerId,
      pagination: {
        ...queryInput,
      },
    });

    return resp;
  }

  @Get('/terminal/info/:terminalId')
  @ApiParam({
    type: String,
    name: 'terminalId',
  })
  @ApiOperation({
    description: 'Fetches a POS terminal information',
  })
  async getPosTerminalInfo(@Param('terminalId') terminalId: string) {
    const terminal = await this.postTerminalService.getPosTerminalInfo(
      terminalId,
    );
    return successResponse(terminal);
  }

  @Get('/transactions-by-terminal/:terminalId')
  async listTransactionsByTerminal(
    @Query() query: PaginationQueryDto,
    @Param('terminalId') terminalId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp =
      await this.posTransactionService.listUserPosTransactionsByTerminal({
        terminalId,
        pagination: {
          ...queryInput,
        },
      });

    return resp;
  }

  @Get('/get-pos-transaction-detail/:transactionId')
  async getPosTransactionDetail(@Param('transactionId') transactionId: string) {
    const resp = await this.posTransactionService.getPosTransactionDetail(
      transactionId,
    );

    return successResponse(resp);
  }

  @Get('/settlements/:ownerId')
  async listSettlements(
    @Query() query: PaginationQueryDto,
    @Param('ownerId') ownerId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.settlementService.listUserSettlements({
      ownerId,
      pagination: {
        ...queryInput,
      },
    });

    return resp;
  }

  @ApiBody({
    type: SetUserPinDto,
  })
  @Post('/user/pin')
  async setUserPin(@Body() body: SetUserPinDto) {
    await this.postTerminalService.setUserPin(body);
    console.log(body);

    return successResponse({
      message: 'User Pin Updated!!!',
    });
  }

  @ApiBody({
    type: SetUserPinByAccountNumberDto,
  })
  @Post('/user/set-pin/by-account-number')
  async setUserPinByAccountNumber(@Body() body: SetUserPinByAccountNumberDto) {
    await this.postTerminalService.setUserPinByNubanAccountNumber(body);
    console.log(body);

    return successResponse({
      message: 'User Pin Updated!!!',
    });
  }

  @ApiBody({
    type: ResetUserPinDto,
  })
  @Post('/user/reset-pin')
  async resetUserPin(@Body() body: ResetUserPinDto) {
    await this.resetUserPin(body);
    console.log(body);

    return successResponse({
      message: 'User Pin updated!!!',
    });
  }

  @ApiResponse({
    type: CardBalanceReponseDto,
  })
  @Get('/card/balance/:cardPan/:pin')
  async getCardBalance(
    @Param('cardPan') cardPan: string,
    @Param('pin') pin: string,
  ) {
    const response = await this.postTerminalService.checkCardBalance({
      pin,
      cardPan,
    });

    return successResponse(response);
  }

  @Post('/card/block/:cardPan')
  async blockCard(@Param('cardPan') cardPan: string) {
    await this.postTerminalService.blockCard(cardPan);

    return successResponse({
      message: 'Card blocked!!!',
    });
  }

  @Post('/card/unblock/:cardPan')
  async unblockCard(@Param('cardPan') cardPan: string) {
    await this.postTerminalService.unblockCard(cardPan);

    return successResponse({
      message: 'Card unblocked!!!',
    });
  }

  @ApiBody({
    type: DebitCardDto,
  })
  @Post('/card/debit')
  async debitCard(@Body() payload: DebitCardDto) {
    const resp = await this.posTransactionService.handleCardlessWithdrawal(
      payload,
    );

    return successResponse(resp);
  }

  @ApiBody({
    type: DebitCardDto,
  })
  @Post('/card/debit-queued')
  async debitCardQueued(@Body() payload: DebitCardDto) {
    const resp = await this.posTransactionService.qhandleCardlessWithdrawal(
      payload,
    );

    return successResponse(resp);
  }

  @ApiResponse({
    type: GetUserNfcCardsByAccountResponseDto,
  })
  @Get('/cards/list/by-account/:accountNumber')
  async listCardsByAccount(@Param('accountNumber') accountNumber: string) {
    const resp = await this.postTerminalService.listCardsByAccountNumber({
      accountNumber,
    });

    return successResponse(resp);
  }

  @ApiBody({
    type: UpdatePosPinDto,
  })
  @Post('/settings/pin-update')
  async updatePosPin(@Body() body: UpdatePosPinDto) {
    await this.postTerminalService.updatePosPin(body);

    return successResponse({
      message: 'POS pin has been updated!!!',
    });
  }

  // @ApiBody({
  //   type: VerifyPosTransactionDto,
  // })
  // @ApiResponseProperty({
  //   type: VerifyPosTransactionResponse,
  // })
  // @Post('/transactions/manual/verify')
  // async verifyPosTransactions(
  //   @Body() body: VerifyPosTransactionDto,
  // ): Promise<StandardResponseDto<VerifyPosTransactionResponse>> {
  //   const resp = await this.posTransactionService.verifyPosTransactions(body);

  //   return successResponse({
  //     unverifiedTransactions: resp.unVerifiedTransactions,
  //   });
  // }

  @ApiBody({
    type: VerifyPosTransactionDto,
  })
  @ApiResponseProperty({
    type: VerifyPosTransactionResponse,
  })
  @Post('/transactions/manual/verify')
  async verifyPosTransactions(
    @Body() body: VerifyPosTransactionDto,
  ): Promise<StandardResponseDto<VerifyPosTransactionResponse>> {
    const resp = await this.posTransactionService.verifySinglePosTransaction(
      body,
    );

    return successResponse(resp);
  }

  @ApiBody({
    type: VerifyPosTransactionDto,
  })
  @ApiResponseProperty({
    type: VerifyPosTransactionResponse,
  })
  @Post('/transactions/manual/verify-queued')
  async verifyPosTransactionsQueue(
    @Body() body: VerifyPosTransactionDto,
  ): Promise<StandardResponseDto<VerifyPosTransactionResponse>> {
    const resp = await this.posTransactionService.verifySinglePosTransactionQueued(
      body,
    );

    return successResponse(resp);
  }

  @ApiBody({
    type: RecordFailedPosTransactionDto,
  })
  @Post('/transactions/record-failed')
  async recordFailedPosTransaction(
    @Body() body: RecordFailedPosTransactionDto,
  ) {
    await this.posTransactionService.recordFailedPosTransaction(body);

    return successResponse({
      message: 'Failed Transaction Recorded',
    });
  }

  @Get('/eod/summary/:terminalId')
  async endOfDaySummary(
    @Param('terminalId') terminalId: string,
    @Query() query: EODSummaryQueryDto,
  ) {
    let date: number | undefined = undefined;

    console.log(query, terminalId);

    if (query.date) {
      date = Number(query.date);
    }
    const resp = await this.postTerminalService.endOfDaySummary({
      terminalId,
      date,
    });

    return resp;
  }

  @ApiBody({
    type: CreateSettlementVendorDto,
  })
  @Post('/settlement/vendor')
  async createSettlementVendor(@Body() body: CreateSettlementVendorDto) {
    const vendor = await this.settlementService.createSettlementVendor(body);

    return successResponse(vendor);
  }

  @Get('/settlement-vendors/:posProfileId')
  async listSettlementVendors(
    @Query() query: PaginationQueryDto,
    @Param('posProfileId') posProfileId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      posProfileId,
    });
    const resp = await this.settlementService.listVendors({
      queryInput: mergedInput,
    });

    return resp;
  }

  @ApiResponse({
    type: GetUserCardResponse,
  })
  @Get('card/user-card-by-pan/:cardPan')
  async getUserCardByPan(
    @Param('cardPan') cardPan: string,
  ): Promise<StandardResponseDto<GetUserCardResponse>> {
    const card = await this.postTerminalService.getCardInfoByPan(cardPan);
    return successResponse(card);
  }

  @ApiBody({
    type: RecordPosReceiptPrintActivityDto,
  })
  @Post('/reciept/record-print')
  async recordPrintActivity(@Body() body: RecordPosReceiptPrintActivityDto) {
    await this.postTerminalService.recordPrintActivity(body);

    return successResponse({
      message: 'Receipt print activity recorded',
    });
  }
}
