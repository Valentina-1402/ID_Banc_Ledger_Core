import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import {
  CreateInvoiceAndSetRecurringDto,
  CreateInvoiceDto,
} from 'src/domain/invoice/dto/invoice.dto';

export class CreateRevstackInvoiceDTO extends CreateInvoiceDto {
  @ApiPropertyOptional({ type: String, required: false })
  @IsString()
  vendorId?: string;

  @ApiProperty({ type: String, required: true })
  @IsString()
  customerId: string;

  @ApiPropertyOptional({ type: String, required: false })
  @IsString()
  groupId?: string;
}

export class CreateRevstackRecurringInvoiceDTO extends CreateInvoiceAndSetRecurringDto {
  @ApiPropertyOptional({ type: String, required: false })
  @IsString()
  vendorId?: string;

  @ApiProperty({ type: String, required: true })
  @IsString()
  customerId: string;
}
