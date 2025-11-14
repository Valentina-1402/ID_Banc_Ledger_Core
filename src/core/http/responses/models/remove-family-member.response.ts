import { ApiProperty } from '@nestjs/swagger';
import FamilyMemberModel from 'src/core/database/models/family-member.model';

export class RemoveFamilyMemberResponse {
  @ApiProperty({ required: true, type: Boolean })
  deleted: boolean;

  @ApiProperty({ required: true, type: FamilyMemberModel })
  record: FamilyMemberModel;

  @ApiProperty({ required: true, type: String })
  id: string;
}
