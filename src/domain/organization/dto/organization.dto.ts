import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsEmail } from 'class-validator';
import {
  API_KEY_TYPE,
  ORGANIZATION_STRUCTURE,
  REGISTRATION_TYPE,
} from '../../../core/types/enums';

export class IncorporationDTO {
  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  registrationNumber: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  certificateOfIncorporation: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  memorandumOfAssociation: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  cacRegistrationForm: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsOptional()
  taxNumber: string;

  @ApiProperty({ required: true, enum: REGISTRATION_TYPE })
  @IsString()
  @IsOptional()
  registrationType: REGISTRATION_TYPE;

  @ApiProperty({ required: true, enum: ORGANIZATION_STRUCTURE })
  @IsString()
  @IsOptional()
  ownershipStructure: ORGANIZATION_STRUCTURE;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsOptional()
  legalName: string;
}

export class CreateOrganizationDto {
  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  size?: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  website: string;
}

export class SetOrganizationDTO {
  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  organizationId: string;
}

export class UpdateOrganizationDto {
  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  phoneNumber?: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  buildingNumber?: string;

  @ApiProperty({ required: false, type: String })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  state?: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  country?: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  size?: string;

  @ApiProperty({ required: false, enum: REGISTRATION_TYPE })
  @IsString()
  @IsOptional()
  type?: REGISTRATION_TYPE;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  logoUrl?: string;
}

export class VerifyOrganizationDto {
  @ApiProperty({ required: false, enum: REGISTRATION_TYPE })
  @IsString()
  @IsNotEmpty()
  type: REGISTRATION_TYPE;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  phoneNumber: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  buildingNumber: string;

  @ApiProperty({ required: false, type: String })
  @IsEmail()
  @IsOptional()
  email: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  city: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  state: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  country: string;
}

export class CreateApiKeyDto {
  @ApiProperty({ required: true, type: String })
  organizationId: string;

  @ApiProperty({ required: true, enum: API_KEY_TYPE })
  type: API_KEY_TYPE;
}

export class VerifyOrganizationDTO {
  @ApiProperty({ required: true, type: Boolean })
  verify: boolean;
}

export class SetOrganizationResponse {
  businessToken: string;
}
