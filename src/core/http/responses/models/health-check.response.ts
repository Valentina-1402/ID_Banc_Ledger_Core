import { ApiProperty } from '@nestjs/swagger';

export class HealthCheckResponse {
  @ApiProperty({ type: Number, required: true })
  uptime!: number;

  @ApiProperty({ type: Number, required: true, isArray: true })
  responseTime!: number[];

  @ApiProperty({ type: Number, required: true })
  timestamp: number;
}
