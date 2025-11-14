import { Body, Controller, Get, Param, Patch, Post, Query, UseFilters, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { PayedPosService } from './payed-pos.service';
import { successResponse } from 'src/core/http/responses/common.response';
import {
  AddOncollectTerminalDto,
  CreateOncollectTerminalResponse,
  CreateRevStackOneCollectBusinessResponse,
  PayedChargeNfcCardDto,
  PayedChargeNfcCardResponseDto,
  PayedChargeNubanWalletDto,
  PayedChargeNubanWalletResponseDto,
  PayedPosCardBalanceResponse,
  PayedPosSetUserPinByCardPanDto,
} from './dto';
import { CreateRevstackOrganizationDTO } from '../revstack/dto/organization.dto';
import { PaginationQueryDto, HttpResourceQuery } from 'src/core/utils/paginator/query-dto';
import { CreateIposChargeProfileResponseDto,
  CreateIposChargeProfileDto,
  UpdateIposChargeProfileDto,
  CreateIposTerminalResponseDto,
  CreateIposTerminalDto, UpdateIposTerminalDto
} from 'src/domain/pos-terminal/ipos/ipos.types';
import { IposService } from 'src/domain/pos-terminal/ipos/ipos.service';
import { PayedIposApiKeyAuthGuard } from 'src/core/guards/payed-ipos-auth.guard';

@ApiTags('app/payed-pos')
@UseFilters(BaseAppExceptionsFilter)
@Controller('app/payed-pos')
export class PayedPosController {
  constructor(private readonly payedPosService: PayedPosService, private readonly iposTerminalService: IposService) {}

  @ApiBody({
    type: PayedChargeNfcCardDto,
  })
  @ApiResponse({
    type: PayedChargeNfcCardResponseDto,
  })
  @Post('/nfc/charge')
  async chargeNfc(@Body() body: PayedChargeNfcCardDto) {
    const resp = await this.payedPosService.chargeNfcCard(body);

    return successResponse(resp);
  }

  @ApiBody({
    type: PayedChargeNfcCardDto,
  })
  @ApiResponse({
    type: PayedChargeNfcCardResponseDto,
  })
  @Post('/nfc/charge-queued')
  async chargeNfcQueued(@Body() body: PayedChargeNfcCardDto) {
    const resp = await this.payedPosService.qChargeNfcCard(body);

    return successResponse(resp);
  }

  @ApiBody({
    type: PayedChargeNubanWalletDto,
  })
  @ApiResponse({
    type: PayedChargeNubanWalletResponseDto,
  })
  @Post('/nuban/charge')
  async chargeNubanWallet(@Body() body: PayedChargeNubanWalletDto) {
    const resp = await this.payedPosService.chargeNubanWallet(body);

    return successResponse(resp);
  }

  @ApiBody({
    type: PayedChargeNubanWalletDto,
  })
  @ApiResponse({
    type: PayedChargeNubanWalletResponseDto,
  })
  @Post('/nuban/charge-queued')
  async chargeNubanWalletQueued(@Body() body: PayedChargeNubanWalletDto) {
    const resp = await this.payedPosService.qChargeNubanWallet(body);

    return successResponse(resp);
  }

  @Post('/onboard/one-collect-business')
  @ApiOperation({
    summary: 'An endpoint to register a OneCollect business on Revstack',
  })
  @ApiBody({
    type: CreateRevstackOrganizationDTO,
  })
  @ApiResponse({
    type: CreateRevStackOneCollectBusinessResponse,
  })
  @ApiBearerAuth()
  @UseGuards(PayedIposApiKeyAuthGuard)
  async registerOnecollectBusiness(
    @Body() body: CreateRevstackOrganizationDTO,
  ) {
    const response = await this.payedPosService.onboardBusiness(body);
    return successResponse(response);
  }

  @Post('/one-collect-terminal')
  @ApiOperation({
    summary: 'An endpoint to add a OneCollect terminal on Payed Pos',
  })
  @ApiBody({
    type: AddOncollectTerminalDto,
  })
  @ApiResponse({
    type: CreateOncollectTerminalResponse,
  })
  @ApiBearerAuth()
  @UseGuards(PayedIposApiKeyAuthGuard)
  async addOneCollectTerminal(@Body() body: AddOncollectTerminalDto) {
    const response = await this.payedPosService.addOnecollectTerminal(body);
    return successResponse(response);
  }

  @ApiBody({
    type: PayedPosSetUserPinByCardPanDto,
  })
  @Post('/user/set-pin/by-pan')
  async setUserPinByCardPan(@Body() body: PayedPosSetUserPinByCardPanDto) {
    await this.payedPosService.setUserPinByCardPan(body);
    console.log(body);

    return successResponse({
      message: 'User Pin Updated!!!',
    });
  }

  @Get('/check-balance/:cardPan')
  @ApiParam({
    type: String,
    name: 'cardPan',
  })
  @ApiOperation({
    summary: 'An endpoint to check card balance on payed pos',
  })
  @ApiResponse({
    type: PayedPosCardBalanceResponse,
  })
  @ApiBearerAuth()
  @UseGuards(PayedIposApiKeyAuthGuard)
  async checkBalance(@Param('cardPan') cardPan: string) {
    const resp = await this.payedPosService.getCardBalance(cardPan);
    return successResponse(resp);
  }

  @ApiResponse({
    type: CreateIposChargeProfileResponseDto,
  })
  @ApiBody({
    type: CreateIposChargeProfileDto,
  })
  @Post('/ipos/charge-profile')
  @ApiBearerAuth()
  @UseGuards(PayedIposApiKeyAuthGuard)
  async createIposChargeProfile(
    @Body() body: CreateIposChargeProfileDto,
  ): Promise<CreateIposChargeProfileResponseDto> {
    const resp = await this.iposTerminalService.createIposChargeProfile(body);

    return { 
      id: resp.id,
    };
  }

  @ApiBody({
    type: UpdateIposChargeProfileDto,
  })
  @Patch('/ipos/charge-profile/update')
  @ApiBearerAuth()
  @UseGuards(PayedIposApiKeyAuthGuard)
  async updateIposChargeProfile(@Body() body: UpdateIposChargeProfileDto) {
    await this.iposTerminalService.updateChargeProfile(body);

    return {
      message: 'Terminal updated!',
    };
  }

  @Get('/ipos/charge-profiles')
  @ApiBearerAuth()
  @UseGuards(PayedIposApiKeyAuthGuard)
  async listIposPriceProfile(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);

    const resp = await this.iposTerminalService.listIposPricingProfiles({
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
  @Post('/ipos/terminal')
  @ApiBearerAuth()
  @UseGuards(PayedIposApiKeyAuthGuard)
  async createIpoTerminal(
    @Body() body: CreateIposTerminalDto,
  ): Promise<CreateIposTerminalResponseDto> {
    const resp = await this.iposTerminalService.createPosTerminal(body);

    return {
      id: resp.id,
    };
  }

  @ApiBody({
    type: UpdateIposTerminalDto,
  })
  @Patch('/ipos/terminal/update')
  @ApiBearerAuth()
  @UseGuards(PayedIposApiKeyAuthGuard)
  async updateIposTerminal(@Body() body: UpdateIposTerminalDto) {
    await this.iposTerminalService.updateIposTerminal(body);

    return {
      message: 'Terminal updated!',
    };
  }

  @Get('/ipos/settlements/:terminalId')
  @ApiBearerAuth()
  @UseGuards(PayedIposApiKeyAuthGuard)
  async listSettlements(
    @Query() query: PaginationQueryDto,
    @Param('terminalId') terminalId: string,
  ) {
    const resp = await this.iposTerminalService.listPosSettlements({
      query,
      terminalId,
    });

    return successResponse(resp);
  }

  @Get('/ipos/transactions/:terminalId')
  @ApiBearerAuth()
  @UseGuards(PayedIposApiKeyAuthGuard)
  async listTransactions(
    @Query() query: PaginationQueryDto,
    @Param('terminalId') terminalId: string,
  ) {
    const resp = await this.iposTerminalService.listPosTransactions({
      query,
      terminalId,
    });

    return successResponse(resp);
  }
}
