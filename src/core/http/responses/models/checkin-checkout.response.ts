import { ApiProperty } from '@nestjs/swagger';

export class CheckInCheckOutResponse {
  @ApiProperty({
    required: true,
    type: String,
    example: '1a503c96-eba2-4fed-9190-32d338fcd542',
  })
  id: string;

  @ApiProperty({
    required: true,
    type: String,
    example: 'check-in',
  })
  type: string;

  @ApiProperty({
    required: true,
    type: String,
    example: '64, Adewunmi Johnsone, Lagos, Nigeria',
  })
  accessLocationName: string;

  @ApiProperty({
    required: true,
    type: String,
    example: '1a503c96-eba2-4fed-9190-32d338fcd315',
  })
  accessLocationId: string;

  @ApiProperty({
    required: true,
    type: String,
    example: '560b46b4-ff42-434a-9f56-88029bdf37bf',
  })
  userId: string;

  @ApiProperty({
    required: true,
    type: String,
    example: 'Victor Cap',
  })
  userName: string;

  @ApiProperty({
    type: String,
    example: '1a503c96-eba2-4fed-9190-32d338fcd315',
  })
  organizationId: string;

  @ApiProperty({
    type: String,
    example: 'Renegade Ventures',
  })
  organizationName: string;
}
