import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEmail,
  IsUrl,
  IsNotEmpty,
} from 'class-validator';

export class CreateRevstackLocationDto {
  // @ApiProperty({
  //   description: 'UUID of the organization',
  //   type: String,
  // })
  // @IsUUID()
  // organizationId: string;

  @ApiProperty({
    description: 'Name of the location',
    type: String,
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Description of the location',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Type of the location',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiProperty({
    description: 'Address of the location',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({
    description: 'City of the location',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({
    description: 'State of the location',
    type: String,
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  state: string;

  @ApiProperty({
    description: 'Country of the location',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({
    description: 'Postal code of the location',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  postalCode?: string;

  @ApiProperty({
    description: 'Phone number of the location',
    type: String,
    required: false,
  })
  @IsNotEmpty()
  @IsString()
  phone: string;

  @ApiProperty({
    description: 'Email of the location',
    type: String,
    required: true,
  })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Website of the location',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsUrl()
  website?: string;

  @ApiProperty({ required: true, type: String, example: '5ae3-duf8-fur4-8gr6' })
  @IsString()
  @IsNotEmpty()
  userId: string;
}

export class CreateRevstackLocationWalletDto {
  @ApiProperty({
    description: 'location id',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  locationId: string;
}
