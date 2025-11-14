import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsNotEmpty, IsOptional } from "class-validator";
import { PaymentMethod, WalletOverdraftTransactionStatus, WalletTransactionStatus } from "src/core/types/enums";

export class SystemAnalyticsGraphDataDto {
    @ApiProperty({
        type: 'string',
      })
    day: string;

    @ApiProperty({
        type: Number,
      })
    cumulativeCount: number
}

export class SystemAnalyticsGraphDataPayloadDto {
    @ApiProperty({
      type: 'string',
      example: '2015-03-25'
    })
    @IsNotEmpty()
    @IsDateString()
    startDate!: string;
  
    @ApiProperty({
        type: 'string',
        example: '2025-03-25'
    })
    @IsNotEmpty()
    @IsDateString()
    endDate!: string;
  }

export class WalletCountGraphDataPayloadDto extends SystemAnalyticsGraphDataPayloadDto {}
export class WalletCountGraphDataResponseDto {
    @ApiProperty({
        type: () => SystemAnalyticsGraphDataDto,
        isArray: true,
      })
    list: SystemAnalyticsGraphDataDto[]
}


export class CustomerCountGraphDataPayloadDto extends SystemAnalyticsGraphDataPayloadDto {}
export class CustomerCountGraphDataResponseDto {
    @ApiProperty({
        type: () => SystemAnalyticsGraphDataDto,
        isArray: true,
      })
    list: SystemAnalyticsGraphDataDto[]
}

export class BusinessCountGraphDataPayloadDto extends SystemAnalyticsGraphDataPayloadDto {}
export class BusinessCountGraphDataResponseDto {
    @ApiProperty({
        type: () => SystemAnalyticsGraphDataDto,
        isArray: true,
      })
    list: SystemAnalyticsGraphDataDto[]
}


export class WalletTransactionGraphDataPayloadDto extends SystemAnalyticsGraphDataPayloadDto {
  @ApiProperty({
    type: 'string',
  })
  provider?: string;

  @ApiProperty({
    enum: Object.values(PaymentMethod),
    required: false,
  })
  channel?: PaymentMethod

  @ApiProperty({
    enum: Object.values(WalletTransactionStatus),
    required: false,
  })
  status?: WalletTransactionStatus
}
export class WalletTransactionGraphDataResponseDto {
    @ApiProperty({
        type: () => SystemAnalyticsGraphDataDto,
        isArray: true,
      })
    list: SystemAnalyticsGraphDataDto[]
}

export class WalletBalanceGraphDataPayloadDto extends SystemAnalyticsGraphDataPayloadDto {}
export class WalletBalanceGraphDataResponseDto {
    @ApiProperty({
        type: () => SystemAnalyticsGraphDataDto,
        isArray: true,
      })
    list: SystemAnalyticsGraphDataDto[]
}

export class WalletCountPayloadDto {
  @ApiProperty({
    type: 'string',
  })
  appId?: string;
}

export class WalletCountResponseDto {
  @ApiProperty({
    type: Number,
  })
  totalWallets: number;
}

export class VirtualBalanceAggregateResponseDto {
  @ApiProperty({
    type: Number,
  })
  totalBalance: number;
}


export class CustomerAndBusinessCountResponseDto {
  @ApiProperty({
    type: Number,
  })
  totalCustomers: number;

  @ApiProperty({
    type: Number,
  })
  totalBusiness: number;
}

export class ProviderPoolAccountBalancesResponseDto {
  @ApiProperty({
    type: Number,
  })
  gruppBalance: number;

  @ApiProperty({
    type: Number,
  })
  getPayedBalance: number;
}

export class InflowOutflowPayloadDto {
  @ApiProperty({
    type: 'string',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({
      type: 'string',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;
  
  @ApiProperty({
    enum: Object.values(PaymentMethod),
    required: false,
  })
  channel?: PaymentMethod;

  @ApiProperty({
    type: 'string',
    example: 'sterling',
    description: 'providers are: sterling | payed | grupp'
  })
  provider?: string;
}

export class InflowOutflowResponseDto {
  @ApiProperty({
    type: Number,
  })
  count: number;

  @ApiProperty({
    type: Number,
  })
  volume: number;
}

export class OverdraftWalletTransactionGraphDataPayloadDto extends SystemAnalyticsGraphDataPayloadDto {
  @ApiProperty({
    type: 'string',
    required: false,
  })
  profileId?: string;

  @ApiProperty({
    enum: Object.values(WalletOverdraftTransactionStatus),
    required: false,
  })
  status?: WalletOverdraftTransactionStatus
}

export class OverdraftWalletTransactionGraphDataResponseDto {
  @ApiProperty({
      type: () => SystemAnalyticsGraphDataDto,
      isArray: true,
    })
  list: SystemAnalyticsGraphDataDto[]
}


