import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class CheckInCheckOutAnalyticsDTO {
  @ApiProperty({
    required: true,
    type: String,
    example: '1702732171556',
  })
  @IsString()
  @IsNotEmpty()
  startDate: string;

  @ApiProperty({
    required: true,
    type: String,
    example: '1702759667587',
  })
  @IsString()
  @IsNotEmpty()
  endDate: string;
}
