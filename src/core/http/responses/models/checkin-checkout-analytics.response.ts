import { ApiProperty } from '@nestjs/swagger';

export class CheckInCheckOutAnalyticsResponse {
  @ApiProperty({
    required: true,
    type: Number,
    example: 5,
  })
  totalNumberOfCheckIn: number;

  @ApiProperty({
    required: true,
    type: Number,
    example: 7,
  })
  totalNumberOfCheckOut: number;

  @ApiProperty({
    required: true,
    type: String,
    example: '1702759667587',
  })
  AVGCheckInTime: string;

  @ApiProperty({
    required: true,
    type: String,
    example: '1702759667587',
  })
  AVGCheckOutTime: string;
}
