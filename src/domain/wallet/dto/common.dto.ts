import { ApiProperty } from '@nestjs/swagger';

export class ServiceChargeDto {
  @ApiProperty({
    type: 'string',
  })
  creditAccountNumber: string;

  @ApiProperty({
    type: Number,
  })
  chargeAmount: number;
}
