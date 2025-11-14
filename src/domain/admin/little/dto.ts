import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { TAG_TYPE } from 'src/core/types/enums';
import { PaginationQueryDto } from 'src/core/utils/paginator/query-dto';

export class UpdateLittleUser {
  @IsEmail()
  @IsOptional()
  @ApiProperty({ type: String, example: 'email@email.com' })
  email: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ type: String, example: '0912764874' })
  phoneNo: string;
}

export class LittleAnalyticCardSalesQuery {
  @IsString()
  @IsOptional()
  organizationId?: string;

  @IsString()
  @IsOptional()
  sortWeek?: string;

  @IsString()
  @IsOptional()
  sortMonth?: string;

  @IsString()
  @IsOptional()
  sortYear?: string;

  @IsString()
  @IsOptional()
  startDate?: string;

  @IsString()
  @IsOptional()
  endDate?: string;
}

export class LittleAnalyticCardSalesResponse {
  @IsNumber()
  @ApiProperty({ type: Number, default: 0 })
  replacement: number;

  @IsNumber()
  @ApiProperty({ type: Number, default: 0 })
  newCard: number;
}

export class LittleAnalyticTerminalsQuery {
  @IsString()
  @IsOptional()
  today?: string;

  @IsString()
  @IsOptional()
  days?: string;
}

export class LittleAnalyticTerminalsResponse {
  @IsString()
  @ApiProperty({ type: String, default: '' })
  terminalId: string;

  @IsString()
  @ApiProperty({ type: String, default: '' })
  terminalName: string;

  @IsNumber()
  @ApiProperty({ type: Number, default: 0 })
  transactionValue: number;

  @IsNumber()
  @ApiProperty({ type: Number, default: 0 })
  transactionVolume: number;
}

export class LittleAnalyticSchoolResponse {
  @IsString()
  @ApiProperty({ type: String, default: '' })
  schoolName: string;

  @IsNumber()
  @ApiProperty({ type: Number, default: 0 })
  transactionValue: number;

  @IsNumber()
  @ApiProperty({ type: Number, default: 0 })
  transactionVolume: number;
}

export class LittleAnalyticOrgTerminalResponse {
  @IsString()
  @ApiProperty({ type: String, default: '' })
  terminalId: string;

  @IsString()
  @ApiProperty({ type: String, default: '' })
  terminalName: string;

  @IsNumber()
  @ApiProperty({ type: Number, default: 0 })
  transactionSalesVolume: number;

  @IsNumber()
  @ApiProperty({ type: Number, default: 0 })
  transactionSalesCount: number;
}

export class LittleAnalyticActiveTerminalQuery {
  @IsString()
  @IsOptional()
  schoolId?: string;

  @IsString()
  @IsOptional()
  sortWeek?: string;

  @IsString()
  @IsOptional()
  sortMonth?: string;

  @IsString()
  @IsOptional()
  sortDate?: string;

  @IsString()
  @IsOptional()
  limit?: string;

  @IsString()
  @IsOptional()
  page?: string;
}

export class LittleAnalyticSortDateAndSchoolQuery {
  @IsString()
  @IsOptional()
  schoolId?: string;

  @IsString()
  @IsOptional()
  sortWeek?: string;

  @IsString()
  @IsOptional()
  sortMonth?: string;

  @IsString()
  @IsOptional()
  sortDate?: string;
}

export class LittleAnalyticDateRangeSchoolQuery {
  @IsString()
  @IsOptional()
  schoolId?: string;

  @IsString()
  @IsOptional()
  sortWeek?: string;

  @IsString()
  @IsOptional()
  sortMonth?: string;

  @IsString()
  @IsOptional()
  sortDate?: string;

  @IsString()
  @IsOptional()
  startDate?: string;

  @IsString()
  @IsOptional()
  endDate?: string;
}

export class LittleAnalyticActiveTerminalsResponseList {
  @IsString()
  @ApiProperty({ type: String, default: '' })
  terminalId: string;

  @IsString()
  @ApiProperty({ type: String, default: '' })
  terminalName: string;

  @IsNumber()
  @ApiProperty({ type: Number, default: 0 })
  totalRevenue: number;

  @IsNumber()
  @ApiProperty({ type: Number, default: 0 })
  transactionVolume: number;
}

export class LittleAnalyticActiveTerminalsResponse {
  @IsArray()
  @ApiProperty({
    type: LittleAnalyticActiveTerminalsResponseList,
    isArray: true,
  })
  data: LittleAnalyticActiveTerminalsResponseList[];

  @IsNumber()
  @ApiProperty({ type: Number, example: 100 })
  totalRecords: number;

  @IsNumber()
  @ApiProperty({ type: Number, example: 10 })
  total: number;

  @IsNumber()
  @ApiProperty({ type: Number, example: 1 })
  page: number;
}

export class LittleAnalyticTransactionChargesResponse {
  @IsNumber()
  @ApiProperty({ type: Number, default: 0 })
  totalCharges: number;
}

export class LittleAnalyticTerminalSalesResponse {
  @IsString()
  @ApiProperty({ type: String, default: '' })
  schoolName?: string;

  @IsNumber()
  @ApiProperty({ type: Number, default: 0 })
  totalSales: number;

  @IsNumber()
  @ApiProperty({ type: Number, default: 0 })
  transactionCount: number;
}

export class TagDto {
  @ApiProperty({ type: String })
  id: string;

  @ApiProperty({ type: String })
  name: string;

  @ApiProperty({ type: String, enum: Object.values(TAG_TYPE) })
  type: TAG_TYPE;

  @ApiProperty({ type: String })
  description?: string;
}

export class CreateTagDto {
  @IsString()
  @ApiProperty({ type: String })
  name: string;

  @IsString()
  @ApiProperty({ type: String })
  description?: string;

  @ApiProperty({ type: String, enum: Object.values(TAG_TYPE) })
  type: TAG_TYPE
}

export class UpdateTagDto {
  @IsString()
  @ApiProperty({ type: String, required: true })
  id: string;

  @ApiProperty({ type: String, required: false })
  name?: string;

  @ApiProperty({ type: String, required: false })

  description?: string;
}

export class DeleteTagDto {
  @IsString()
  @ApiProperty({ type: String, required: true })
  id: string;
}

export class TagItemDto {
  @ApiProperty({ type: String, required: true })
  tagId: string;

  @ApiProperty({ type: String, required: true })
  itemId: string;
}

export class TagItemResponseDto {
  @ApiProperty({ type: String, required: true })
  id: string;

  @ApiProperty({ type: String, required: true })
  tagId: string;

  @ApiProperty({ type: String, required: true })
  itemId: string;
}

export class UnTagItemDto {
  @ApiProperty({ type: String, required: true })
  tagId: string;

  @ApiProperty({ type: String, required: true })
  itemId: string;
}

export class ConnectSchoolToLittleDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, required: true })
  schoolOrgId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, required: true })
  littleOrgId: string;
}

export class ChargeLittlePaymentLinkOrderDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, description: 'Payment Link Order ID', required: true})
  orderId: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, description: 'Little Wallet ID of the child', required: true})
  littleWalletId: string;
}

export class GetSchoolableSchoolsDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, description: 'School types', required: false, enum: ['k-12', 'tertiary']})
  type?: string;
}