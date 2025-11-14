import { ApiProperty } from '@nestjs/swagger';
import { USER_TYPE } from '../../../../core/types/enums';

export class UserResponse {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: String })
  emailAddress: string;

  @ApiProperty({ required: true, enum: USER_TYPE })
  type: USER_TYPE;

  @ApiProperty({ required: true })
  isActive: boolean;

  @ApiProperty({ required: false, type: String })
  lastName?: string;

  @ApiProperty({ required: false, type: String })
  firstName?: string;

  @ApiProperty({ required: false, type: String })
  middleName?: string;

  @ApiProperty({ required: false, type: String })
  phoneNumber?: string;
}
