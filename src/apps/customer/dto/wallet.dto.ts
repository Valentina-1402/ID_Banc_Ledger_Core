import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateCustomerWalletDTO {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'e353e673-3556-4848-975e-965e84710c6b',
  })
  customerId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'e353e673-3556-4848-975e-965e84710c6b',
  })
  organizationId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'vistalog',
  })
  accountName: string;
}

export class BusinessWalletTransafer {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'e353e673-3556-4848-975e-965e84710c6b',
  })
  cardId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: '1234567',
  })
  userAccountNumber: string;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: Number,
    example: '50000',
  })
  amount: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: '1234567',
  })
  organizationAccountNumber: string;
}

export class CustomerWalletFreezeActivityDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'e353e673-3556-4848-975e-965e84710c6b',
  })
  cardId: string;

  @IsBoolean()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: Boolean, example: false })
  freezeWallet: boolean;
}

export class CustomerAppAggregateWalletBalanceQueryDto {
  @ApiProperty({ type: String, required: false })
  organizationId?: string;

  @ApiProperty({ type: String, required: false })
  ownerId?: string;

  @ApiProperty({ type: String, required: false })
  locationId?: string;
}

export class CustomerAppAggregateWalletBalanceQueryResponseDto {
  @ApiProperty({ type: Number, required: false })
  balance: number;
}
