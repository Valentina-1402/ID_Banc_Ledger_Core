import { Body, Controller, Post, UseFilters } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiResponse, ApiTags } from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { BusinessCountGraphDataPayloadDto, BusinessCountGraphDataResponseDto, 
  CustomerAndBusinessCountResponseDto, 
  CustomerCountGraphDataPayloadDto, CustomerCountGraphDataResponseDto, 
  InflowOutflowPayloadDto, 
  InflowOutflowResponseDto, 
  OverdraftWalletTransactionGraphDataPayloadDto, 
  OverdraftWalletTransactionGraphDataResponseDto, 
  ProviderPoolAccountBalancesResponseDto, 
  VirtualBalanceAggregateResponseDto, 
  WalletBalanceGraphDataPayloadDto, WalletBalanceGraphDataResponseDto, 
  WalletCountGraphDataPayloadDto, WalletCountGraphDataResponseDto,
  WalletCountPayloadDto, WalletCountResponseDto, WalletTransactionGraphDataPayloadDto, 
  WalletTransactionGraphDataResponseDto } from './dto';
import { SystemAnalyticsService } from './system-analytics.service';

@ApiBearerAuth()
@ApiTags('admin/system-analytics')
@UseFilters(new BaseAppExceptionsFilter())
@Controller('admin/system-analytics')
export class SystemAnalyticsController {
    constructor(private readonly systemAnalyticsService: SystemAnalyticsService) {
    }

  @Post('/virtual-balance')
  @ApiResponse({
    type: VirtualBalanceAggregateResponseDto,
  })
  async virtualBalanceAggregate(
  ) {
    return this.systemAnalyticsService.virtualBalanceAggregate();
  }

  @Post('/wallet-count')
  @ApiResponse({
    type: WalletCountResponseDto,
  })
  @ApiBody({
    type: WalletCountPayloadDto,
  })
  async walletCount(
    @Body() body: WalletCountPayloadDto,
  ) {
    return this.systemAnalyticsService.walletCount(body);
  }

  @Post('/customer-and-business-count')
  @ApiResponse({
    type: CustomerAndBusinessCountResponseDto,
  })
  async customerAndBusinessCount(
  ) {
    return this.systemAnalyticsService.customerAndBusinessCount();
  }

  @Post('/inflow-volume-and-count')
  @ApiResponse({
    type: InflowOutflowResponseDto,
  })
  @ApiBody({
    type: InflowOutflowPayloadDto,
  })
  async inflowVolumeAndCount(
    @Body() body: InflowOutflowPayloadDto,
  ) {
    return this.systemAnalyticsService.totalInflows(body);
  }

  @Post('/outflow-volume-and-count')
  @ApiResponse({
    type: InflowOutflowResponseDto,
  })
  @ApiBody({
    type: InflowOutflowPayloadDto,
  })
  async outflowVolumeAndCount(
    @Body() body: InflowOutflowPayloadDto,
  ) {
    return this.systemAnalyticsService.totalOutflows(body);
  }

  @Post('/pool-account-balances')
  @ApiResponse({
    type: ProviderPoolAccountBalancesResponseDto,
  })
  async providerPoolAccountBalances(
  ) {
    return this.systemAnalyticsService.providerPoolWalletBalances();
  }

  @Post('/graph-data/wallet-count')
  @ApiResponse({
    type: WalletCountGraphDataResponseDto,
  })
  @ApiBody({
    type: WalletCountGraphDataPayloadDto,
  })
  async walletCountGraphData(
    @Body() body: WalletCountGraphDataPayloadDto,
  ) {
    return this.systemAnalyticsService.walletCountGraphData(body);
  }

  @Post('/graph-data/customer-count')
  @ApiResponse({
    type: CustomerCountGraphDataResponseDto,
  })
  @ApiBody({
    type: CustomerCountGraphDataPayloadDto,
  })
  async customerCountGraphData(
    @Body() body: CustomerCountGraphDataPayloadDto,
  ) {
    return this.systemAnalyticsService.customerCountGraphData(body);
  }

  @Post('/graph-data/business-count')
  @ApiResponse({
    type: BusinessCountGraphDataResponseDto,
  })
  @ApiBody({
    type: BusinessCountGraphDataPayloadDto,
  })
  async businessCount(
    @Body() body: BusinessCountGraphDataPayloadDto,
  ) {
    return this.systemAnalyticsService.businessCountGraphData(body);
  }

  @Post('/graph-data/wallet-transaction')
  @ApiResponse({
    type: WalletTransactionGraphDataResponseDto,
  })
  @ApiBody({
    type: WalletTransactionGraphDataPayloadDto,
  })
  async walletTransactionData(
    @Body() body: WalletTransactionGraphDataPayloadDto,
  ) {
    return this.systemAnalyticsService.walletTransactionsGraphData(body);
  }

  @Post('/graph-data/daily-wallet-balances')
  @ApiResponse({
    type: WalletBalanceGraphDataResponseDto,
  })
  @ApiBody({
    type: WalletBalanceGraphDataPayloadDto,
  })
  async virtualBalanceData(
    @Body() body: WalletBalanceGraphDataPayloadDto,
  ) {
    return this.systemAnalyticsService.virtualBalanceGraphData(body);
  }

  @Post('/overdraft/graph-data/accrued-interest')
  @ApiResponse({
    type: OverdraftWalletTransactionGraphDataResponseDto,
  })
  @ApiBody({
    type: OverdraftWalletTransactionGraphDataPayloadDto,
  })
  async overdraftAccruedInterest(
    @Body() body: OverdraftWalletTransactionGraphDataPayloadDto,
  ) {
    return this.systemAnalyticsService.overdraftAccruedInterestsGraphData(body);
  }

  @Post('/overdraft/graph-data/interest-earned')
  @ApiResponse({
    type: OverdraftWalletTransactionGraphDataResponseDto,
  })
  @ApiBody({
    type: OverdraftWalletTransactionGraphDataPayloadDto,
  })
  async overdraftInterestEarned(
    @Body() body: OverdraftWalletTransactionGraphDataPayloadDto,
  ) {
    return this.systemAnalyticsService.overdraftInterestEarnedGraphData(body);
  }

  @Post('/overdraft/graph-data/total-overdraft-drawn')
  @ApiResponse({
    type: OverdraftWalletTransactionGraphDataResponseDto,
  })
  @ApiBody({
    type: OverdraftWalletTransactionGraphDataPayloadDto,
  })
  async overdraftDrawn(
    @Body() body: OverdraftWalletTransactionGraphDataPayloadDto,
  ) {
    return this.systemAnalyticsService.overdraftTotalAmountDrawnGraphData(body);
  }

  @Post('/overdraft/graph-data/total-overdraft-repaid')
  @ApiResponse({
    type: OverdraftWalletTransactionGraphDataResponseDto,
  })
  @ApiBody({
    type: OverdraftWalletTransactionGraphDataPayloadDto,
  })
  async overdraftRepaid(
    @Body() body: OverdraftWalletTransactionGraphDataPayloadDto,
  ) {
    return this.systemAnalyticsService.overdraftTotalAmountRepaidGraphData(body);
  }
}
