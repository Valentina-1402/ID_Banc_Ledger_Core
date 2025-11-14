/* eslint-disable @typescript-eslint/no-explicit-any */
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class RegisterCustomerAppDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: 'FlutterWave Inc' })
  appName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  description: string;

  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: 'hello@email.com' })
  email: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: '09011221122' })
  phone: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: true, type: String })
  organizationId?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'house 10 alien street kolawole',
  })
  address: string;
}

export class RegisterCustomerAppWithLogoDto extends RegisterCustomerAppDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Image file to upload',
  })
  logo: any;
}

export class createCustomerAppCustomerDto {
  @IsString()
  @ApiProperty({ required: true, type: String })
  userId: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: '122' })
  cardPan?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String})
  organizationId?: string;
}

export class createCustomerAppCustomerFromPosDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: 'Mack' })
  firstName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: 'Stephen' })
  lastName: string;

  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: 'MaAngel@gmail.com' })
  email: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: '09012364643' })
  phoneNo?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: '122' })
  cardPan: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  nin?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  bvn?: string;
}

export class CompleteCustomerPinResetRequestDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'e353e673-3556-4848-975e-965e84710c6b',
  })
  cardId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'e353e673-3556-4848-975e-965e84710c6b',
  })
  otpIdentifier: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: '1222' })
  otpCode: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: '1222' })
  pin: string;
}

export class AssignCardToCustomerAppCustomerDto {
  @IsString()
  @ApiProperty({ required: true, type: String })
  userId: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String, example: '122' })
  cardPan: string;
}