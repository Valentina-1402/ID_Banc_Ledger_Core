import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  InvoiceTaxDiscountTypes,
  InvoiceTaxDiscountValueTypes,
} from 'src/core/database/models/invoice-tax-discount.model';

export class CreateTaxDiscountDto {
  @ApiProperty({
    enum: InvoiceTaxDiscountTypes,
    required: true,
  })
  @IsNotEmpty()
  @IsEnum(InvoiceTaxDiscountTypes)
  type: InvoiceTaxDiscountTypes;

  @ApiProperty({
    type: String,
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    type: Number,
    required: false,
    example: 4,
  })
  @IsNotEmpty()
  @IsNumber()
  value: number;

  @ApiProperty({
    enum: InvoiceTaxDiscountValueTypes,
    required: true,
    examples: ['percentage', 'flat'],
  })
  @IsNotEmpty()
  @IsEnum(InvoiceTaxDiscountValueTypes)
  valueType: InvoiceTaxDiscountValueTypes;

  @ApiProperty({
    type: String,
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  organizationId: string;
}

export class DeleteTaxDiscountDto {
  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  id: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  organizationId: string;
}

export class UpdateTaxDiscountDto {
  @ApiProperty({
    enum: InvoiceTaxDiscountTypes,
    required: true,
  })
  @IsNotEmpty()
  @IsEnum(InvoiceTaxDiscountTypes)
  type: InvoiceTaxDiscountTypes;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  organizationId: string;

  @ApiProperty({
    type: String,
    required: false,
    description: 'This is optional',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    type: Number,
    required: false,
    example: 4,
  })
  @IsOptional()
  @IsNumber()
  value?: number;

  @ApiProperty({
    enum: InvoiceTaxDiscountValueTypes,
    required: true,
    examples: ['percentage', 'flat'],
  })
  @IsNotEmpty()
  @IsEnum(InvoiceTaxDiscountValueTypes)
  valueType: InvoiceTaxDiscountValueTypes;
}
