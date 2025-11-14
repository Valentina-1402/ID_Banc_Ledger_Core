import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { SCHOOL_GROUPS_AUTH_TYPES } from 'src/core/database/models/schoolablepay-school-groups.model';

export class UpdateGroupSchoolAuthTypeDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, enum: Object.values(SCHOOL_GROUPS_AUTH_TYPES) })
  authType: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    type: String,
  })
  groupSchoolId: string;
}
