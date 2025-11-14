import { ApiProperty } from '@nestjs/swagger';

export class FamilyResponse {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: String })
  familyName: string;

  @ApiProperty({ required: true, type: String })
  familyDescription: string;
}
