import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { REVSTACK_WALLET_OWNER_TYPE } from 'src/core/types/enums';

export class CreateRevstackWalletDTO {
  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  accountName: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  currency: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  organizationId: string;

  @ApiProperty({ required: true, enum: REVSTACK_WALLET_OWNER_TYPE })
  @IsEnum(REVSTACK_WALLET_OWNER_TYPE)
  @IsNotEmpty()
  walletOwnerType: REVSTACK_WALLET_OWNER_TYPE;
}

export class ChargeNfcCardDto {
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: Number })
  amount: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  cardId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  eposTerminalId: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  memo?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  transactionPin: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  userId: string;
}

export class RevstackAppAggregateWalletBalanceQueryDto {
  @ApiProperty({ type: String, required: false })
  organizationId?: string;

  @ApiProperty({ type: String, required: false })
  ownerId?: string;
}

export class RevstackAppAggregateWalletBalanceQueryResponseDto {
  @ApiProperty({ type: Number, required: false })
  balance: number;
}
