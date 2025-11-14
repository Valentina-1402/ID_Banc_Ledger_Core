import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseFilters,
  Req,
  RawBodyRequest,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  AppInputException,
  BaseAppExceptionsFilter,
} from 'src/core/exceptions';
import { IposService } from '../../domain/pos-terminal/ipos/ipos.service';
import {
  CreateIposTerminalDto,
  CreateIposTerminalResponseDto,
  IposChargeNfcCardDto,
  IposChargeNfcCardResponseDto,
  IposPagination,
  IposSetUserPinByCardPanDto,
} from '../../domain/pos-terminal/ipos/ipos.types';
import { successResponse } from 'src/core/http/responses/common.response';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { IposUtilService } from '../../domain/pos-terminal/ipos/ipos-util.service';
import { Webhook } from 'svix';
import { Request as ExpressRequest } from 'express';
import { WalletTransactionService } from 'src/domain/wallet/wallet-transaction/wallet-transaction.service';
import { PayedIposApiKeyAuthGuard } from 'src/core/guards/payed-ipos-auth.guard';

@ApiTags('app/ipos')
@UseFilters(BaseAppExceptionsFilter)
@Controller('app/ipos')
export class IposController {
  constructor(
    private readonly iposService: IposService,
    private readonly iposUtilService: IposUtilService,
    private readonly walletTxService: WalletTransactionService,
  ) {}

  @ApiBody({
    type: IposChargeNfcCardDto,
  })
  @ApiResponse({
    type: IposChargeNfcCardResponseDto,
  })
  @Post('/nfc/charge')
  async chargeNfc(@Body() body: IposChargeNfcCardDto) {
    const resp = await this.iposService.chargeNfcCard(body);

    return successResponse(resp);
  }

  @ApiBody({
    type: IposChargeNfcCardDto,
  })
  @ApiResponse({
    type: IposChargeNfcCardResponseDto,
  })
  @Post('/nfc/charge-queued')
  async chargeNfcQueued(@Body() body: IposChargeNfcCardDto) {
    const resp = await this.iposService.qChargeNfcCard1(body);

    return successResponse(resp);
  }

  @ApiBody({
    type: IposSetUserPinByCardPanDto,
  })
  @Post('/user/set-pin/by-pan')
  async setUserPinByCardPan(@Body() body: IposSetUserPinByCardPanDto) {
    await this.iposService.setUserPinByCardPan(body);
    console.log(body);

    return successResponse({
      message: 'User Pin Updated!!!',
    });
  }

  @Get('/pos-transactions/:terminalId')
  @ApiBearerAuth()
  @UseGuards(PayedIposApiKeyAuthGuard)
  async listTransactions(
    @Query() query: PaginationQueryDto,
    @Param('terminalId') terminalId: string,
  ) {
    const resp = await this.iposService.listPosTransactions({
      query,
      terminalId,
    });

    return successResponse(resp);
  }

  @Get('/charge-profiles')
  @ApiBearerAuth()
  @UseGuards(PayedIposApiKeyAuthGuard)
  async listIposPriceProfile(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);

    const resp = await this.iposService.listIposPricingProfiles({
      queryInput,
    });

    return resp;
  }

  @ApiResponse({
    type: CreateIposTerminalResponseDto,
  })
  @ApiBody({
    type: CreateIposTerminalDto,
  })
  @Post('/terminal')
  @ApiBearerAuth()
  @UseGuards(PayedIposApiKeyAuthGuard)
  async createIpoTerminal(
    @Body() body: CreateIposTerminalDto,
  ): Promise<CreateIposTerminalResponseDto> {
    const resp = await this.iposService.createPosTerminal(body);

    return {
      id: resp.id,
    };
  }

  @Get('/terminal/:terminalId')
  @ApiBearerAuth()
  @UseGuards(PayedIposApiKeyAuthGuard)
  async getTerminalInfo(@Param('terminalId') terminalId: string) {
    const resp = await this.iposService.getTerminalInfo({
      terminalId,
    });

    return successResponse(resp);
  }

  @Get('/terminals/unassigned')
  @ApiBearerAuth()
  @UseGuards(PayedIposApiKeyAuthGuard)
  async listUnassignedTerminals(@Query() query: IposPagination) {
    const resp = await this.iposService.listUnassignedPosTerminals(query);

    return successResponse(resp);
  }

  @Get('/settlements/:terminalId')
  @ApiBearerAuth()
  @UseGuards(PayedIposApiKeyAuthGuard)
  async listSettlements(
    @Query() query: PaginationQueryDto,
    @Param('terminalId') terminalId: string,
  ) {
    const resp = await this.iposService.listPosSettlements({
      query,
      terminalId,
    });

    return successResponse(resp);
  }

  @Get('/transactions-by-settlement/:settlementId')
  @ApiBearerAuth()
  @UseGuards(PayedIposApiKeyAuthGuard)
  async getTransactionForSettlement(
    @Param('settlementId') settlementId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      posSettlementTag: {
        $ilike: `%_${settlementId}`,
      },
    });
    const resp = await this.walletTxService.listWalletTransactions({
      queryInput: mergedInput,
    });

    return resp;
  }

  @Get('/transactions-by-settlement-group/:settlementGroupId')
  @ApiBearerAuth()
  @UseGuards(PayedIposApiKeyAuthGuard)
  async getTransactionBySettlementGroup(
    @Param('settlementGroupId') settlementGroupId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      clientRef: {
        $ilike: `%_${settlementGroupId}`,
      },
    });
    const resp = await this.walletTxService.listWalletTransactions({
      queryInput: mergedInput,
    });

    return resp;
  }

  @Post('/pos-funds-inflow')
  async payedPosInflowCallback(@Req() req: RawBodyRequest<ExpressRequest>) {
    const sviSecret = process.env.SVIX_AUTH_TOKEN ?? '';
    const wh = new Webhook(sviSecret);

    const raw = req.rawBody;

    if (!raw) {
      throw new AppInputException('Request Payload Empty!!!');
    }

    const rawStr = raw.toString('utf-8');
    const headers = req.headers;

    try {
      const payload = await wh.verify(
        rawStr,
        headers as Record<string, string>,
      );
      const resp = await this.iposUtilService.handleNubanInflow(payload as any);

      return resp;
    } catch (e) {
      throw new AppInputException('Invalid payload');
    }
  }
}
