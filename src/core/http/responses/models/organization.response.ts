import { ApiProperty } from '@nestjs/swagger';

export class OrganizationResponse {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: String })
  name: string;

  @ApiProperty({ required: true, type: Boolean })
  isVerified?: boolean;

  @ApiProperty({ required: true, type: String })
  phoneNumber?: string;

  @ApiProperty({ required: true, type: String })
  address?: string;

  @ApiProperty({ required: true, type: String })
  state?: string;

  @ApiProperty({ required: true, type: String })
  ownerId?: string;

  @ApiProperty({ required: true, type: Boolean })
  incorporated?: boolean;

  @ApiProperty({ required: true, type: Number })
  employeeSize: number;

  @ApiProperty({ required: true, type: String })
  website: string;
}
