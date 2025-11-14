import { ApiProperty } from '@nestjs/swagger';
import { number } from 'yup';

export class ResolvedUserResponse {
  @ApiProperty({ required: true, type: String })
  surname?: string;

  @ApiProperty({ required: true, type: String })
  firstName?: string;

  @ApiProperty({ required: true, type: String })
  middleName?: string;

  @ApiProperty({ required: true, type: String })
  phoneNumber?: string;

  @ApiProperty({ required: true, type: String })
  emailAddress?: string;

  @ApiProperty({ required: true, type: String })
  sex?: string;
}

export class ResolvedOrganizationResponse {
  @ApiProperty({ required: true, type: String })
  name?: string;

  @ApiProperty({ required: true, type: String })
  address?: string;

  @ApiProperty({ required: true, type: String })
  type?: string;

  @ApiProperty({ required: true, type: String })
  category?: string;

  @ApiProperty({ required: true, type: String })
  email?: string;

  @ApiProperty({ required: true, type: String })
  phone?: string;

  @ApiProperty({ required: true, type: number })
  employeeSize?: number;

  @ApiProperty({ required: true, type: String })
  verificationStatus?: string;
}
