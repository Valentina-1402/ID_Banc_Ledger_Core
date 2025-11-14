import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { CreateInvoiceItemDto } from './invoice-item.dto';
import { IssueInvoiceToDto } from './issue-invoice.dto';
import { InvoiceStatus } from '../invoice.service';

export class CreateInvoiceDto {
  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  invoiceSubject: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  organizationId: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  appId: string;

  @ApiProperty({
    type: String,
    required: true,
    example: 'Please pay to the company account',
  })
  @IsNotEmpty()
  @IsString()
  term: string;

  @ApiProperty({ type: String, required: true, example: '29/01/2024' })
  @IsNotEmpty()
  @IsString()
  dueDate: string;

  @ApiProperty({ type: String, required: true, example: '22/01/2024' })
  @IsNotEmpty()
  @IsString()
  invoiceDate: string;

  @ApiProperty({
    type: String,
    required: false,
    example: 'f13b322b-f11f-4623-8a48-40d155eeffe7',
  })
  @IsOptional()
  @IsString()
  overallTaxId?: string;

  @ApiProperty({
    type: String,
    required: false,
    example: '8d94a10a-0744-4dcc-a99a-3869277d87b9',
  })
  @IsOptional()
  @IsString()
  overallDiscountId?: string;

  @ApiProperty({ type: [CreateInvoiceItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @ArrayMinSize(1)
  @Type(() => CreateInvoiceItemDto)
  items: CreateInvoiceItemDto[];

  @ApiProperty({
    type: IssueInvoiceToDto,
    required: false,
    description:
      'Should be present if you want to directly issue this invoice to an organization or user.',
  })
  @IsOptional()
  @Type(() => IssueInvoiceToDto)
  issueTo?: IssueInvoiceToDto;
}

export class UpdateInvoiceDto {
  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  invoiceSubject?: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  organizationId: string;

  @ApiProperty({
    type: String,
    required: false,
    example: 'Please pay to the company account',
  })
  @IsOptional()
  @IsString()
  term?: string;

  @ApiProperty({
    required: false,
    enum: InvoiceStatus,
    examples: InvoiceStatus,
  })
  @IsOptional()
  @IsEnum(InvoiceStatus)
  status?: InvoiceStatus;

  @ApiProperty({ type: String, required: false, example: '29/01/2024' })
  @IsOptional()
  @IsString()
  dueDate?: string;

  @ApiProperty({ type: String, required: false, example: '22/01/2024' })
  @IsOptional()
  @IsString()
  invoiceDate?: string;

  @ApiProperty({
    type: String,
    required: false,
    example: 'f13b322b-f11f-4623-8a48-40d155eeffe7',
  })
  @IsOptional()
  @IsString()
  overallTaxId?: string;

  @ApiProperty({
    type: String,
    required: false,
    example: '8d94a10a-0744-4dcc-a99a-3869277d87b9',
  })
  @IsOptional()
  @IsString()
  overallDiscountId?: string;

  @ApiProperty({ type: CreateInvoiceItemDto })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @ArrayMinSize(1)
  @Type(() => CreateInvoiceItemDto)
  items?: CreateInvoiceItemDto[];

  @ApiProperty({
    type: String,
    required: false,
    example: 'Valentine Recurring for Parents',
  })
  @IsOptional()
  @IsString()
  profileName?: string;

  @ApiProperty({
    type: Boolean,
    required: false,
    example: false,
    description: 'Setting this to true tells the invoice to never expire',
  })
  @IsOptional()
  @IsBoolean()
  neverExpires?: boolean;

  @ApiProperty({ type: String, required: false, example: '22/01/2024' })
  @IsOptional()
  @IsString()
  recurringStartsDate?: string;

  @ApiProperty({ type: String, required: false, example: '29/01/2024' })
  @IsOptional()
  @IsString()
  recurringEndDate?: string;

  @ApiProperty({
    type: Number,
    required: false,
    example: 2,
    description: 'This is the number of days, week, month or years',
  })
  @IsOptional()
  @IsNumber()
  repeatEvery?: number;

  @ApiProperty({
    type: String,
    required: false,
    examples: ['week', 'day', 'month', 'year'],
  })
  @IsOptional()
  @IsString()
  repeatPeriod?: string;

  @ApiProperty({
    type: IssueInvoiceToDto,
    required: false,
    description:
      'Should be present if you want to directly issue this invoice to an organization or user.',
  })
  @IsOptional()
  @Type(() => IssueInvoiceToDto)
  issueTo?: IssueInvoiceToDto;
}

export class DeleteInvoiceDto {
  @IsNotEmpty()
  @IsString()
  InvoiceId: string;

  @IsNotEmpty()
  @IsString()
  organizationId: string;
}

export class CreateInvoiceRecurringDto {
  @ApiProperty({
    type: String,
    required: true,
    example: 'Valentine Recurring for Parents',
  })
  @IsNotEmpty()
  @IsString()
  profileName: string;

  @ApiProperty({
    type: Boolean,
    required: true,
    example: false,
    description: 'Setting this to true tells the invoice to never expire',
  })
  @IsOptional()
  @IsBoolean()
  neverExpires: boolean;

  @ApiProperty({ type: String, required: true, example: '22/01/2024' })
  @IsNotEmpty()
  @IsString()
  recurringStartsDate: string;

  @ApiProperty({ type: String, required: true, example: '29/01/2024' })
  @IsNotEmpty()
  @IsString()
  recurringEndDate: string;

  @ApiProperty({
    type: Number,
    required: true,
    example: 2,
    description: 'This is the number of days, week, month or years',
  })
  @IsNotEmpty()
  @IsNumber()
  repeatEvery: number;

  @ApiProperty({
    type: String,
    required: true,
    examples: ['week', 'day', 'month', 'year'],
  })
  @IsNotEmpty()
  @IsString()
  repeatPeriod: string;
}

export class CreateInvoiceAndSetRecurringDto extends CreateInvoiceRecurringDto {
  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  invoiceSubject: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  organizationId: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  appId: string;

  @ApiProperty({
    type: String,
    required: true,
    example: 'Please pay to the company account',
  })
  @IsNotEmpty()
  @IsString()
  term: string;

  @ApiProperty({ type: String, required: true, example: '29/01/2024' })
  @IsNotEmpty()
  @IsString()
  dueDate: string;

  @ApiProperty({ type: String, required: true, example: '22/01/2024' })
  @IsNotEmpty()
  @IsString()
  invoiceDate: string;

  @ApiProperty({
    type: String,
    required: false,
    example: 'f13b322b-f11f-4623-8a48-40d155eeffe7',
  })
  @IsOptional()
  @IsString()
  overallTaxId?: string;

  @ApiProperty({
    type: String,
    required: false,
    example: '8d94a10a-0744-4dcc-a99a-3869277d87b9',
  })
  @IsOptional()
  @IsString()
  overallDiscountId?: string;

  @ApiProperty({ type: CreateInvoiceItemDto })
  @IsArray()
  @ValidateNested({ each: true })
  @ArrayMinSize(1)
  @Type(() => CreateInvoiceItemDto)
  items: CreateInvoiceItemDto[];

  @ApiProperty({
    type: IssueInvoiceToDto,
    required: false,
    description:
      'Should be present if you want to directly issue this invoice to an organization or user.',
  })
  @IsOptional()
  @Type(() => IssueInvoiceToDto)
  issueTo?: IssueInvoiceToDto;
}
