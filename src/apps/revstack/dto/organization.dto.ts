import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsObject,
  IsEmail,
} from 'class-validator';
import {
  RevstackOrganizationBranch,
  RevstackOrganizationDocuments,
  RevstackOrganizationRepresentative,
} from 'src/core/database/models/revstack-app-organization.model';
import { REGISTRATION_TYPE } from 'src/core/types/enums';

const branchesExamples = {
  name: 'JDK - Shomolu',
  address: '37, Popoola street',
  state: 'Lagos',
  phoneNumber: '08176353666',
};

const representativeExample = {
  firstName: 'John',
  lastName: 'Doe',
  bvn: '8473837222',
  nin: '84828484',
  utilityBill: 'www.uploader.com/link-to-file',
  idDocuments: 'www.uploader.com/link-to-file',
  idType: 'passport',
};

const documentsExample = {
  CAC: 'www.uploader.com/link-to-file',
  memart: 'www.uploader.com/link-to-file',
  formCO2: 'www.uploader.com/link-to-file',
  formCO7: 'www.uploader.com/link-to-file',
};

export class CreateRevstackOrganizationDTO {
  @ApiProperty({ required: true, type: String, example: 'JDK LTD' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ required: true, type: String, example: 'contact@jdk.com.ng' })
  @IsString()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ required: true, type: String, example: '5ae3-duf8-fur4-8gr6' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ required: true, type: String, example: 'jdk.com.ng' })
  @IsString()
  @IsNotEmpty()
  website: string;

  @ApiProperty({ required: true, type: String, example: '09047362233' })
  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @ApiProperty({ required: true, type: String, example: '64, Shino street' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({ required: true, type: String, example: 'Lagos' })
  @IsString()
  @IsNotEmpty()
  state: string;

  @ApiProperty({
    required: false,
    type: String,
    example: '5ae3-duf8-fur4-8gr6',
  })
  @IsString()
  @IsOptional()
  parentOrganization?: string;

  @ApiProperty({
    required: true,
    type: String,
    enum: REGISTRATION_TYPE,
    example: 'private_incorporated_company',
  })
  @IsString()
  @IsNotEmpty()
  type: REGISTRATION_TYPE;

  @ApiProperty({ required: false, type: Array, example: [branchesExamples] })
  @IsArray()
  @IsOptional()
  branches?: RevstackOrganizationBranch[];

  @ApiProperty({ required: false, type: Array, example: documentsExample })
  @IsObject()
  @IsOptional()
  documents?: RevstackOrganizationDocuments;

  @ApiProperty({
    required: false,
    type: Object,
    example: representativeExample,
  })
  @IsObject()
  @IsOptional()
  principalShareholder?: RevstackOrganizationRepresentative;

  @ApiProperty({
    required: false,
    type: Array,
    example: [representativeExample],
  })
  @IsArray()
  @IsOptional()
  directors?: RevstackOrganizationRepresentative[];
}

export class CreateRevStackOrganizationResponse {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: String })
  name?: string;

  @ApiProperty({ required: true, type: String })
  organizationId?: string;

  @ApiProperty({ required: true, type: String })
  ownerId: string;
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
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  state?: string;

  @ApiProperty({ required: false, enum: REGISTRATION_TYPE })
  @IsString()
  @IsOptional()
  type?: REGISTRATION_TYPE;

  @ApiProperty({ required: false, type: Array, example: [branchesExamples] })
  @IsArray()
  @IsOptional()
  branches?: RevstackOrganizationBranch[];

  @ApiProperty({
    required: false,
    type: Object,
    example: representativeExample,
  })
  @IsObject()
  @IsOptional()
  principalShareholder: RevstackOrganizationRepresentative;

  @ApiProperty({
    required: false,
    type: Array,
    example: [representativeExample],
  })
  @IsArray()
  @IsOptional()
  directors: RevstackOrganizationRepresentative[];
}

export class UpdateBaseOrganizationDto {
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
  state?: string;
}
