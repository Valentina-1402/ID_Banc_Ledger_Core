import { ApiProperty } from '@nestjs/swagger';

export class AfrigoDebitWalletPayloadDto {
  @ApiProperty({
    type: String,
  })
  accountNumber: string;

  @ApiProperty({
    type: Number,
  })
  amount: number;

  @ApiProperty({
    type: String,
  })
  transactionRef: string;

  @ApiProperty({
    type: String,
  })
  transactionType: string;

  @ApiProperty({
    type: String,
  })
  acquiringInstitution: string;

  @ApiProperty({
    type: String,
  })
  forwardingInstitution: string;

  @ApiProperty({
    type: Number,
  })
  fee: number;

  @ApiProperty({
    type: String,
  })
  currency: string;

  @ApiProperty({
    type: String,
  })
  systemTraceAuditNumber: string;
}

export class AfrigoDebitWalletResponseDto {
  @ApiProperty({
    type: String,
  })
  transactionId: string;
}

export class AfrigoWalletBalanceResponseDto {
  @ApiProperty({
    type: Number,
  })
  balance: number;
}

export class AfrigoReverseTransactionPayloadDto {
  @ApiProperty({
    type: String,
  })
  transactionRef: string;

  @ApiProperty({
    type: String,
  })
  accountNumber: string;
}

export class AfrigoReverseTransactionResponseDto {
  @ApiProperty({
    type: String,
  })
  reversalTransactionId: string;
}
