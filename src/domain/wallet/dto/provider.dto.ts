import { ApiProperty } from '@nestjs/swagger';
import { ServiceChargeDto } from './common.dto';
import { FilterQueryOrder } from 'src/core/types/types';

export class LinkPayedWalletPayload {
  @ApiProperty({
    type: 'string',
  })
  accountNumber!: string;

  @ApiProperty({
    type: 'string',
  })
  accountName!: string;
}

export class InitialExternalTransferPayload {
  @ApiProperty({
    type: Number,
  })
  amount: number;

  @ApiProperty({
    type: 'string',
  })
  fromWalletAccountNumber!: string;

  @ApiProperty({
    type: 'string',
  })
  toExternalAccountNumber!: string;

  @ApiProperty({
    type: 'string',
  })
  accountName!: string;

  @ApiProperty({
    type: 'string',
  })
  bankName!: string;

  @ApiProperty({
    type: 'string',
  })
  bankCode!: string;

  @ApiProperty({
    type: 'string',
    required: false,
  })
  memo?: string;

  @ApiProperty({
    type: 'string',
    required: false,
  })
  ownerId?: string;

  @ApiProperty({
    type: 'string',
    required: false,
  })
  organizationId?: string;

  @ApiProperty({
    type: () => ServiceChargeDto,
    required: false,
  })
  serviceCharge?: ServiceChargeDto;

  @ApiProperty({
    type: 'string',
    required: false,
  })
  clientRef?: string;

  @ApiProperty({
    type: 'string',
    required: false,
  })
  provier?: string;
}

export class ResolveAccountNamePayload {
  @ApiProperty({
    type: 'string',
  })
  accountNumber!: string;

  @ApiProperty({
    type: 'string',
  })
  bankCode!: string;
}

export class PoolWalletTransactionsPaginationQueryDto {
  @ApiProperty({
    description: 'Page Size',
    example: 100,
    type: Number,
    required: false,
  })
  pageSize?: number;

  @ApiProperty({
    description: 'Page Number',
    example: 1,
    type: Number,
    required: false,
  })
  pageNumber?: number;

  @ApiProperty({
    description: 'Query Order',
    enum: Object.values(FilterQueryOrder),
    type: String,
  })
  order?: FilterQueryOrder;

  @ApiProperty({
    description: 'Pool wallet name, e.g: inflow | outflow',
    example: 'inflow',
    type: String,
  })
  type?: string;
}
