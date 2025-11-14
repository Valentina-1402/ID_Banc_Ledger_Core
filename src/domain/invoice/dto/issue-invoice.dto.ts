import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { CustomerTypes } from '../invoice.service';

export class IssueInvoiceToDto {
  @ApiProperty({ type: String, enum: Object.values(CustomerTypes), required: true })
  @IsNotEmpty()
  @IsString()
  type: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  id: string;
}
