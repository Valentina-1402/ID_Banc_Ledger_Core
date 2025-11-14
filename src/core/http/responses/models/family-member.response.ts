import { ApiProperty } from '@nestjs/swagger';
import FamilyUserTypeModel from 'src/core/database/models/family-user-types.model';

export class FamilyMemberResponse {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: String })
  firstName: string;

  @ApiProperty({ required: true, type: String })
  lastName: string;

  @ApiProperty({ required: true, type: String })
  familyId: string;

  @ApiProperty({ required: true, type: FamilyUserTypeModel })
  familyUserType: FamilyUserTypeModel;

  @ApiProperty({ required: true, type: String })
  familyUserTypeId: string;
}
