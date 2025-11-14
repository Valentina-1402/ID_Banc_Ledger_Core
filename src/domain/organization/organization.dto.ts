import { ApiProperty } from '@nestjs/swagger';
import { API_KEY_TYPE } from '../../core/types/enums';

export class CreateOrganizationDto {
  @ApiProperty({ required: true, type: String })
  name: string;

  @ApiProperty({ required: true, type: String })
  phoneNumber: string;

  @ApiProperty({ required: true, type: String })
  address: string;
}

export class CreateApiKeyDto {
  @ApiProperty({ required: true, type: String })
  organizationId: string;

  @ApiProperty({ required: true, enum: API_KEY_TYPE })
  type: API_KEY_TYPE;
}
