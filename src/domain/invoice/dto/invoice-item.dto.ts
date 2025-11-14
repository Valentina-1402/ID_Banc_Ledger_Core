import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateInvoiceItemDto {
  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  productId: string;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  discountId?: string;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  taxId?: string;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  variantId?: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  itemDetails: string;

  @ApiProperty({ type: Number, example: 2, required: true })
  @IsNotEmpty()
  @IsNumber()
  quantity: number;

  @ApiProperty({ type: Number, example: 8000, required: false, description: 'Optional value' })
  @IsOptional()
  @IsNumber()
  itemRate: number;
}

export class DeleteInvoiceItemDto {
  @IsNotEmpty()
  @IsString()
  itemId: string;

  @IsNotEmpty()
  @IsString()
  invoiceId: string;
}

export class UpdateInvoiceItemDto {
  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  itemId: string;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  discountId?: string;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  variantId?: string;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  taxId?: string;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  itemDetails?: string;

  @ApiProperty({ type: Number, required: false })
  @IsOptional()
  @IsNumber()
  quantity?: number;

  @ApiProperty({ type: Number, required: false })
  @IsOptional()
  @IsNumber()
  itemRate?: number;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  productId?: string;
}
