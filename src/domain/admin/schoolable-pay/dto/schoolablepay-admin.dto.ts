import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsEmail } from 'class-validator';

export class CreateSchoolablePaySchoolDto {
  @IsString()
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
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
    example: 'Account password',
  })
  password: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'School Name',
  })
  schoolName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'School Type',
    description: 'University, coding school',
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
}

export class CreateBusinessWalletPayloadDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
  })
  accountName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
  })
  organizationId: string;
}
