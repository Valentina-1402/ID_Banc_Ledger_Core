import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { TransactionLimitInterval } from 'src/core/types/enums/transaction-limit.enum';

export class SetCustomerCardTransactionLimitDTO {
  @IsNotEmpty()
  @IsNumber()
  amount: number;

  @IsNotEmpty()
  @IsString()
  cardId: string;

  @IsNotEmpty()
  @IsString()
  interval: TransactionLimitInterval;

  @IsNotEmpty()
  @IsString()
  userId: string;
}

export class GetNfcCardsResponse {
  @IsNotEmpty()
  @IsString()
  cardId: string;

  @IsNotEmpty()
  @IsString()
  organizationId: string | undefined;

  @IsNotEmpty()
  @IsString()
  organizationName: string | undefined;

  @IsNotEmpty()
  @IsString()
  walletId: string;

  @IsNotEmpty()
  @IsNumber()
  walletBalance: number;

  @IsNotEmpty()
  @IsString()
  customerName: string;
}

export class AssignCardToCustomerDto {
  @ApiProperty({ type: String, example: '123455' })
  cardPan: string;

  @ApiProperty({ type: String, example: '12dh-4f94-f49edd-432d-dd' })
  organizationId: string;

  @ApiProperty({ type: String, example: '12dh-4f94-f49edd-432d-dd' })
  userId: string;

  @ApiProperty({ type: String, example: '12dh-4f94-f49edd-432d-dd' })
  walletId: string;
}
