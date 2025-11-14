import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import {
  TransactionLimitInterval,
  TransactionLimitType,
} from 'src/core/types/enums/transaction-limit.enum';

export class SetTransactionLimitDto {
  @ApiProperty({
    type: Number,
  })
  @IsNotEmpty()
  amount: number;

  @ApiProperty({
    enum: TransactionLimitInterval,
  })
  @IsEnum(TransactionLimitInterval)
  @IsNotEmpty()
  interval: TransactionLimitInterval;

  @ApiProperty({
    type: String,
  })
  @IsNotEmpty()
  targetId: string;

  @ApiProperty({
    enum: TransactionLimitType,
  })
  @IsEnum(TransactionLimitType)
  @IsNotEmpty()
  type: TransactionLimitType;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  applyCardLimitToWallet?: boolean;
}
