import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNotEmpty,
  IsEmail,
  IsArray,
  IsObject,
  IsBoolean,
} from 'class-validator';
import { SchoolablePayStaffRoles } from '../k12/schoolablepay-k12.service';
import { SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE } from 'src/core/types/enums/schoolablepay.app.enum';

export class SchoolablePayK12RegistrationDto {
  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: '9008820-3738hd-3uud2sbnkd',
    description: 'This should be a userID. Optional',
  })
  ownerId?: string;

  @IsString()
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({
    required: false,
    type: String,
    example: 'hello@school.com',
    description: 'This should be the school email address',
  })
  email: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'School Name',
  })
  schoolName: string;

  @IsArray()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    isArray: true,
  })
  schoolType: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: true,
    type: String,
    example: 'www.school.com',
  })
  webUrl: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: '09000000002',
  })
  phoneNumber: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'School Address',
  })
  address: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
  })
  password?: string;
}

export class CreateSchoolablePayK12StafDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String })
  firstName: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String })
  surName: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String })
  middleName?: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, enum: ['male', 'female'] })
  gender: string;

  @IsOptional()
  @IsEmail()
  @ApiProperty({ type: String })
  email?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String })
  dob?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String })
  nin?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String })
  address?: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String })
  phoneNumber?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
    enum: Object.values(SchoolablePayStaffRoles),
  })
  role: string;

  // private and optional
  userId?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE,
    enum: Object.values(SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE),
    default: SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE.INITIATOR_FUNDS_TRANSFER_ROLE,
  })
  transferRole?: string;
}

export class UpdateSchoolablePayK12StafDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  firstName?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  surName?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  middleName?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  gender?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String })
  dob?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String })
  nin?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String })
  address?: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String })
  phoneNumber?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
    enum: Object.values(SchoolablePayStaffRoles),
  })
  role?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  transferRole?: string;
}

export class CreateK12ParentInformationDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  surname: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  firstName: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  middleName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  gender?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  phoneNumber: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  email: string;
}

export class CreateSchoolablePayK12StudentDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  surname: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  firstName: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  middleName?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
    enum: ['Male', 'Female'],
  })
  gender: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  genoType?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  bloodGroup?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  dob?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  schoolReg?: string;

  @IsObject()
  @IsOptional()
  @ApiProperty({
    type: CreateK12ParentInformationDto,
    required: false,
  })
  parent?: CreateK12ParentInformationDto;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  familyId?: string;
}

export class UpdateSchoolablePayK12StudentDto {
  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  surname?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  firstName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  middleName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  gender?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  dob?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  schoolReg?: string;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({
    type: Boolean,
    required: false,
  })
  archieved?: boolean;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({
    type: Boolean,
    required: false,
  })
  graduated?: boolean;
}

export class QueryK12SessionDto {
  @IsString()
  @IsOptional()
  active?: string;
}

export class SchoolablePayK12RegistrationGroupDto {
  @IsString()
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({
    required: false,
    type: String,
    example: 'hello@school.com',
    description: 'This should be the school email address',
  })
  email: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'School Name',
  })
  schoolName: string;

  @IsArray()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    isArray: true,
  })
  schoolType: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: true,
    type: String,
    example: 'www.school.com',
  })
  webUrl: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: '09000000002',
  })
  phoneNumber: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'School Address',
  })
  address: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
  })
  password?: string;
}
