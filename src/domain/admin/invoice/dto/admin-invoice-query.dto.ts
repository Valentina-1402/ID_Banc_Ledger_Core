import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { InvoiceStatusResponse } from 'src/core/http/responses/models/invoice.response';
import { InvoiceStatus } from 'src/domain/invoice/invoice.service';

export class AdminInvoiceQueryDto {
  @ApiProperty({
    type: String,
    required: false,
    example: '0f5e9345-fa1b-436e-954a-a2b321c743d4',
  })
  @IsString()
  @IsOptional()
  organization?: string;

  @ApiProperty({ type: InvoiceStatusResponse, examples: InvoiceStatus })
  @IsString()
  @IsOptional()
  status?: InvoiceStatusResponse;
}
