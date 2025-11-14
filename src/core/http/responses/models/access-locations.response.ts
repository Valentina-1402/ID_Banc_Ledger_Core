import { ApiProperty } from '@nestjs/swagger';

export class AccessLocationResponse {
  @ApiProperty({
    required: true,
    type: String,
    example: '1a503c96-eba2-4fed-9190-32d338fcd315',
  })
  id: string;

  @ApiProperty({
    required: true,
    type: String,
    example: '34, Adeniji Street, Shomolu',
  })
  name: string;

  @ApiProperty({
    required: true,
    type: String,
    example: '1a503c96-eba2-4fed-9190-32d338fcd315',
  })
  businessId: string;

  @ApiProperty({ required: true, type: String, example: 'Jenkins PLC' })
  businessName: string;
}
