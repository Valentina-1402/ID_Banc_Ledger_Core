import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import RevstackAppPaymentModel from 'src/core/database/models/revstack-app-payment';

export class CreatePaymentDto {
  @ApiPropertyOptional()
  @IsString()
  customerId?: string;

  @ApiPropertyOptional()
  @IsString()
  vendorId?: string;

  @ApiProperty()
  @IsNumber()
  amountReceived: number;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  bankCharges?: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  paymentMethod: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  paymentReference?: string;

  @ApiProperty()
  @IsDate()
  @IsNotEmpty()
  paymentDate: Date;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  invoiceId?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  productId?: string;
}

export class PaymentResponseDto implements Partial<RevstackAppPaymentModel> {
  @ApiProperty({
    type: String,
  })
  organizationId: string;

  @ApiProperty({
    type: String,
  })
  customerId: string;

  @ApiProperty({
    type: String,
  })
  vendorId: string;

  @ApiProperty({
    type: String,
  })
  @ApiProperty({
    type: Number,
  })
  amountReceived: number;

  @ApiProperty({
    type: Number,
  })
  bankCharge?: number | undefined;

  @ApiProperty({
    type: String,
  })
  paymentMethod: string;

  @ApiProperty({
    type: String,
  })
  paymentReference: string;

  @ApiProperty({
    type: String,
  })
  paymentDate: Date;

  @ApiProperty({
    type: String,
  })
  attachment: string;

  @ApiProperty({
    type: String,
  })
  invoiceId: string;

  @ApiProperty({
    type: String,
  })
  productId: string;

  @ApiProperty({
    type: String,
  })
  id: string;

  @ApiProperty({
    type: String,
  })
  createdAt: string;

  @ApiProperty({
    type: String,
  })
  updatedAt?: string | undefined;

  @ApiProperty({
    type: String,
  })
  deletedAt?: Date | undefined;
}
