import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseFilters,
  UseGuards,
} from '@nestjs/common';
import { AfrigoService } from './afrigo.service';
import { ApiBearerAuth, ApiBody, ApiResponse, ApiTags } from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { AfrigoApiKeyAuthGuard } from 'src/core/guards/afrigo-apikey-auth.guard';
import {
  AfrigoDebitWalletPayloadDto,
  AfrigoDebitWalletResponseDto,
  AfrigoReverseTransactionPayloadDto,
  AfrigoReverseTransactionResponseDto,
  AfrigoWalletBalanceResponseDto,
} from './afrigo.dto';

@ApiTags('app/afrigo')
@UseFilters(BaseAppExceptionsFilter)
@Controller('app/afrigo')
export class AfrigoController {
  constructor(private readonly afrigoService: AfrigoService) {}

  @Get('/walletbalance/:accountNumber')
  @ApiResponse({
    type: AfrigoWalletBalanceResponseDto,
  })
  @ApiBearerAuth()
  @UseGuards(AfrigoApiKeyAuthGuard)
  async checkBalance(@Param('accountNumber') accountNumber: string) {
    return this.afrigoService.checkBalance(accountNumber);
  }

  @Post('/debitwallet')
  @ApiResponse({
    type: AfrigoDebitWalletResponseDto,
  })
  @ApiBody({
    type: AfrigoDebitWalletPayloadDto,
  })
  @ApiBearerAuth()
  @UseGuards(AfrigoApiKeyAuthGuard)
  async debitWallet(@Body() body: AfrigoDebitWalletPayloadDto) {
    return this.afrigoService.debitWallet(body);
  }

  @Post('/reversetransaction')
  @ApiResponse({
    type: AfrigoReverseTransactionResponseDto,
  })
  @ApiBody({
    type: AfrigoReverseTransactionPayloadDto,
  })
  @ApiBearerAuth()
  @UseGuards(AfrigoApiKeyAuthGuard)
  async reverseTransaction(@Body() body: AfrigoReverseTransactionPayloadDto) {
    return this.afrigoService.reverseTransaction(body);
  }
}
