import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  IsUrl,
} from 'class-validator';
import {
  REVSTACK_MEMBER_ROLES,
  REVSTACK_MEMBER_STATUS,
} from 'src/core/database/models/revstack-app-organization-members';

export class AddMemberToLocation {
  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  memberId: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiProperty({ required: true })
  @IsUrl()
  @IsNotEmpty()
  url: string;
}

export class InviteRevstackOrganizationMember {
  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  url: string;

  @ApiProperty({ required: true, enum: REVSTACK_MEMBER_ROLES })
  @IsEnum(REVSTACK_MEMBER_ROLES)
  @IsNotEmpty()
  role: REVSTACK_MEMBER_ROLES;
}

export class UpdateRevstackOrganizationMember {
  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ required: true, enum: REVSTACK_MEMBER_STATUS })
  @IsEnum(REVSTACK_MEMBER_STATUS)
  @IsOptional()
  status: REVSTACK_MEMBER_STATUS;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  url: string;

  @ApiProperty({ required: true, enum: REVSTACK_MEMBER_ROLES })
  @IsEnum(REVSTACK_MEMBER_ROLES)
  @IsNotEmpty()
  role: REVSTACK_MEMBER_ROLES;
}
