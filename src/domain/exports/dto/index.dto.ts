import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class ExportDateRangeDto {
  @IsNotEmpty()
  @ApiProperty({ type: String, required: true })
  startDate: string;

  @IsNotEmpty()
  @ApiProperty({ type: String, required: true })
  endDate: string;
}
