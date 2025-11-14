import { Controller, Get, Param } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiProperty, ApiResponse } from '@nestjs/swagger';
import {
  StandardResponseDto,
  successResponse,
} from './core/http/responses/common.response';
import { WalletService } from './domain/wallet/wallet.service';

class VirtualAccountDto {
  @ApiProperty({
    type: 'string',
  })
  virtualAccountNumber!: string;

  @ApiProperty({
    type: 'string',
  })
  bankName!: string;

  @ApiProperty({
    type: 'string',
  })
  accountName!: string;

  @ApiProperty({
    type: 'string',
  })
  bankCode!: string;
}

class VirtualAccountResponseDto {
  @ApiProperty({
    type: () => VirtualAccountDto,
    required: false,
  })
  virtualAccount?: VirtualAccountDto;
}
@Controller('schoolable')
export class AppController {
  constructor(private readonly walletService: WalletService) {}

  @Get('wallet/virtual-account/:accountNumber')
  @ApiResponse({ type: VirtualAccountResponseDto })
  async getVirtualAccount(
    @Param('accountNumber') accountNumber: string,
  ): Promise<StandardResponseDto<VirtualAccountResponseDto>> {
    const walletProviders = await this.walletService.listAccountProviders({
      accountNumber,
    });

    if (!walletProviders[0]) {
      return successResponse({});
    }

    return successResponse({
      virtualAccount: {
        accountName: walletProviders[0].providerAccountName ?? '',
        virtualAccountNumber: walletProviders[0].providerAccountNumber ?? '',
        bankCode: walletProviders[0].providerBankCode ?? '',
        bankName: walletProviders[0].providerBankName ?? '',
      },
    });
  }
}

@Controller('')
export class HomeController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
