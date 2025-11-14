/* eslint-disable @typescript-eslint/no-explicit-any */
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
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
import { InvoiceTaxDiscountValueTypes } from 'src/core/database/models/invoice-tax-discount.model';
import { SchoolInvoiceChargeEnum, SchoolInvoicePaymentReminderEnum } from 'src/core/database/models/schoolablepay-invoice-preference.model';
import { PaginationQueryDto } from 'src/core/utils/paginator/query-dto';
import { UpdateInvoiceDto } from 'src/domain/invoice/dto/invoice.dto';

export const InvoiceDate = (dateInstance: any = null) => {
  const date = dateInstance instanceof Date ? dateInstance : new Date();
  const month = date.getMonth() + 1;
  const monthString = month < 10 ? `0${month}` : month;
  const day = date.getDate() < 10 ? `0${date.getDate()}` : date.getDate();
  return `${monthString}/${day}/${date.getFullYear()}`;
};

export const OneTimeInvoiceDueDate = (dateInstance: any = null) => {
  const date = dateInstance instanceof Date ? dateInstance : new Date();
  date.setDate(date.getDate() + 30);
  const month = date.getMonth() + 1;
  const monthString = month < 10 ? `0${month}` : month;
  const day = date.getDate() < 10 ? `0${date.getDate()}` : date.getDate();
  return `${monthString}/${day}/${date.getFullYear()}`;
};

export class CreateSchoolInvoiceItemDto {
  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  productId: string;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  variantId?: string;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  discountId?: string;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  taxId?: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  itemDetails: string;
}

export class CreateSchoolablePayOneTimeInvoiceDto {
  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  schoolableStudentReg: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  courseId: string;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  sessionId?: string;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  semesterId?: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  invoiceSubject: string;

  @ApiProperty({
    type: String,
    required: true,
    example: 'Please pay to the school account',
  })
  @IsNotEmpty()
  @IsString()
  term: string;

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

  @ApiProperty({ type: [CreateSchoolInvoiceItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @ArrayMinSize(1)
  @Type(() => CreateSchoolInvoiceItemDto)
  items: CreateSchoolInvoiceItemDto[];
}

export class CreateSchoolablePayInstalmentInvoiceDto extends CreateSchoolablePayOneTimeInvoiceDto {
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ type: Number, required: true, default: 2 })
  numberOfInstalment: number;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ type: Number, required: true, default: 100 })
  baseAmount: number;
}

export class CreateSchoolablePayK12InvoiceDto {
  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  sessionId: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  termId: string;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  studentId: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  classroomId: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  invoiceSubject: string;

  @ApiProperty({
    type: String,
    required: true,
    example: 'Please pay to the school account',
  })
  @IsNotEmpty()
  @IsString()
  term: string;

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

  @ApiProperty({ type: [CreateSchoolInvoiceItemDto] })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @ArrayMinSize(1)
  @Type(() => CreateSchoolInvoiceItemDto)
  items?: CreateSchoolInvoiceItemDto[];
}

export class UpdateSchoolabkePayK12InvoiceDto extends UpdateInvoiceDto {
  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  sessionId?: string;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  termId?: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  classroomId: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  staffId: string;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  otpToken?: string;
}

export class CreateSchoolDiscountDto {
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
}

export class CreateStaffInvoicePermissionDto {
  @ApiProperty({ type: String, required: true })
  staffId: string;

  @ApiProperty({ type: Boolean, required: true })
  canApprove: boolean;

  @ApiProperty({ type: Boolean, required: true })
  canRequestUpdate: boolean;

  @ApiProperty({ type: Boolean, required: true })
  canUpdate: boolean;

  @ApiProperty({ type: Boolean, required: true })
  canDelete: boolean;
}

export class ApproveInvoiceEditRequestDto {
  @ApiProperty({ type: String, required: true })
  invoiceId: string;

  @ApiProperty({ type: String, required: true })
  staffId: string;

  @ApiProperty({ type: String, required: true })
  otpToken: string;
}

export class AchieveSchoolInvoiceDto {
  @ApiProperty({ type: String, required: true })
  invoiceId: string;

  @ApiProperty({ type: String, required: true })
  staffId: string;
}

export class AggregateSchoolInvoiceDto {
  @ApiProperty({ type: String, required: false })
  sessionId?: string;

  @ApiProperty({ type: String, required: false })
  termId?: string;

  @ApiProperty({ type: Boolean, required: false })
  isPaid?: boolean;
}

export class SchoolInvoiceAnalyticsDto {
  @ApiProperty({ type: String, required: false })
  sessionId?: string;

  @ApiProperty({ type: String, required: false })
  termId?: string;
}

export class FetchClassroomInvoicesDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  sessionId?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  termId?: string;
}

export class FetchSchoolInvoicePaymentsDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  invoiceId?: string;
}

export class SchoolInvoicePreferenceDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false, enum: SchoolInvoiceChargeEnum})
  invoiceCharge?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false, enum: SchoolInvoicePaymentReminderEnum})
  paymentReminder?: string;

  @ApiProperty({ type: String, required: false, isArray: true, enum: ['invoice sent', 'invoice paid', 'pause all'] })
  notification?: string[];
}

export class SchoolInvoiceActionsDto {
  @IsOptional()
  @IsBoolean()
  @ApiProperty({ type: Boolean, required: false })
  sendViaEmail?: boolean;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({ type: Boolean, required: false })
  sendViaWhatsapp?: boolean;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({ type: Boolean, required: false })
  getInvoiceUrl?: boolean;
}

export class FetchSchoolInvoicesDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  sessionId?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  termId?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false, enum: ['draft', 'issued'] })
  status?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false, enum: ['yes', 'no'] })
  populate?: string;
}

export class ManuallyChargeSchoolInvoiceDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: false })
  invoiceId: string;

  @ApiProperty({
    type: Number,
    required: false,
    example: 4000,
    description: 'Optional amount. Would default to invoice pending balance if amount is not specified.',
  })
  @IsOptional()
  @IsNumber()
  amount?: number;

  @ApiProperty({
    type: Boolean,
    required: false,
    example: false,
    description: 'An optional parameter to take wallet balance as the amount to pay',
  })
  @IsOptional()
  @IsBoolean()
  chargeFromWallet?: boolean;
}

export class FetchSchoolInvoiceAnalyticDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  sessionId?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  termId?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, required: true })
  startDate: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, required: true })
  endDate: string;
}

export class CreateBulkSchoolablePayK12InvoiceDto {
  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  sessionId: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  termId: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  classroomId: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  invoiceSubject: string;

  @ApiProperty({
    type: String,
    required: true,
    example: 'Please pay to the school account',
  })
  @IsNotEmpty()
  @IsString()
  term: string;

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

  @ApiProperty({ type: [CreateSchoolInvoiceItemDto] })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @ArrayMinSize(1)
  @Type(() => CreateSchoolInvoiceItemDto)
  items?: CreateSchoolInvoiceItemDto[];
  
  @IsArray()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
    isArray: true,
  })
  students: string[];
}
