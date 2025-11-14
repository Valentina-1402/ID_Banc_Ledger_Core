import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  API_ORGANIZATION_MEMBER_ROLE,
  ORGANIZATION_MEMBER_STATUS,
} from '../../../core/types/enums';

export class CreateOrganizationDTO {
  name: string;
  phoneNumber: string;
  address: string;
  state: string;
  incorporated: boolean;
  registrationNumber: string;
}

export class OrganizationMemberUserResponseDto {
  @ApiProperty({ required: false, type: String })
  firstName: string;

  @ApiProperty({ required: false, type: String })
  lastName: string;

  @ApiProperty({ required: false, type: String })
  emailAddress: string;

  @ApiProperty({ required: false, type: String })
  phoneNumber: string;
}

export class UpdateOrganizationMemberRoleDto {
  @ApiProperty({ required: false, enum: API_ORGANIZATION_MEMBER_ROLE })
  @IsString()
  role: API_ORGANIZATION_MEMBER_ROLE;

  @ApiProperty({ required: false, enum: ORGANIZATION_MEMBER_STATUS })
  @IsString()
  status: ORGANIZATION_MEMBER_STATUS;
}

export class OrganizationMemberInviteResponseDto {
  @ApiProperty({ required: true, type: String })
  @IsString()
  sent: string;
}

export class OrganizationMemberInviteDto {
  @ApiProperty({ required: true, type: String })
  @IsEmail()
  email: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  url: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  firstName: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  lastName: string;

  @ApiProperty({ required: false, enum: API_ORGANIZATION_MEMBER_ROLE })
  @IsString()
  role: API_ORGANIZATION_MEMBER_ROLE;
}

export class OrganizationMemberAcceptInviteDto {
  @ApiProperty({ required: true, type: String })
  @IsString()
  token: string;
}

export class OrganizationMemberResponseDto {
  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  id: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  organizationId: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  userId: string;

  @ApiProperty({ required: false, enum: API_ORGANIZATION_MEMBER_ROLE })
  @IsString()
  @IsOptional()
  role: API_ORGANIZATION_MEMBER_ROLE;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  createdAt: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  updatedAt: string;

  @ApiProperty({ required: false, type: OrganizationMemberUserResponseDto })
  @IsOptional()
  user: OrganizationMemberUserResponseDto;
}

export class AddOrganizationMemberDto {
  @ApiProperty({ required: true, type: String })
  @IsEmail()
  email: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  url: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  firstName: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  lastName: string;

  @ApiProperty({ required: false, enum: API_ORGANIZATION_MEMBER_ROLE })
  @IsEnum(API_ORGANIZATION_MEMBER_ROLE)
  @IsNotEmpty()
  role: API_ORGANIZATION_MEMBER_ROLE;
}
