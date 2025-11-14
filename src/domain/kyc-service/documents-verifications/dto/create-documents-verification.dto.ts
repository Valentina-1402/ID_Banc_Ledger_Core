import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString } from 'class-validator';
import { FETCH_360VIEW_MODE } from '../../services/mono-lookup.service';

export class CacVerificationDto {
  @ApiProperty({ description: 'unique customer reference' })
  @IsString()
  customerReference: string;

  @ApiProperty({
    example: 'Rc323479',
    description: 'company name or rc number',
  })
  @IsString()
  companyNameOrRcNumber: string;
}

export class CompanyShareholderVerificationDto {
  @ApiProperty({ description: 'unique customer reference' })
  @IsString()
  customerReference: string;

  @ApiProperty({
    example: '1234567',
    description:
      'id field in the external_service_response field of cac verification',
  })
  @IsString()
  companyId: string;
}

export class GetUserAccountsWithBvnOrPhone {
  @ApiProperty({ description: 'unique customer reference' })
  @IsString()
  customerReference: string;

  @ApiProperty({
    enum: FETCH_360VIEW_MODE,
    enumName: 'FETCH_360VIEW_MODE',
    type: () => FETCH_360VIEW_MODE,
  })
  @IsEnum(FETCH_360VIEW_MODE)
  mode: FETCH_360VIEW_MODE;

  @ApiProperty({
    description: 'phone number if mode is PHONE or bvn number if mode is BVN',
  })
  number: string;
}

export class AddressVerificationDto {
  @ApiProperty({ description: 'unique customer reference' })
  @IsString()
  customerReference: string;

  @ApiProperty({ example: '55055820431' })
  @IsString()
  meterNumber: string;

  @ApiProperty({
    example:
      '8 Professor Gabriel Olusanya St, Lekki Phase I 106104, Lekki, Lagos',
  })
  @IsString()
  address: string;
}

export class InternationalPassportVerificationDto {
  @ApiProperty({ description: 'unique customer reference' })
  @IsString()
  customerReference: string;

  @ApiProperty({ example: 'A00400000' })
  @IsString()
  passportNumber: string;

  @ApiProperty({ example: 'test' })
  @IsString()
  lastName: string;
}

export class TaxIdentificationNumberVerificationDto {
  @ApiProperty({ description: 'unique customer reference' })
  @IsString()
  customerReference: string;

  @ApiProperty({ example: '12392112349' })
  @IsString()
  tinNumber: string;
}

export class DriverLicenseVerificationDto {
  @ApiProperty({ description: 'unique customer reference' })
  @IsString()
  customerReference: string;

  @ApiProperty({ example: 'AAD23208212298' })
  @IsString()
  licenseNumber: string; //"AAD23208212298",

  @ApiProperty({ example: '1999-12-21' })
  @IsString()
  dateOfBirth: string; //"1999-12-21",

  @ApiProperty({ example: 'Samuel' })
  @IsString()
  firstName: string; //"Samuel",

  @ApiProperty({ example: 'Olamide' })
  @IsString()
  lastName: string; //"Olamide"
}

export class NinOrVninVerificationDto {
  @ApiProperty({ description: 'unique customer reference' })
  @IsString()
  customerReference: string;

  @ApiProperty({
    example: 'AA1234567890123B',
    description: 'nin or vnin number',
  })
  @IsString()
  ninOrVnin: string;
}

export class NinSeamfixVerificationDto {
  @ApiProperty({ description: 'unique customer reference' })
  @IsString()
  customerReference: string;

  @ApiProperty({
    example: 'SF895332826955L0',
    description: 'nin',
  })
  @IsString()
  nin: string;
}

export class VNinSeamfixVerificationDto {
  @ApiProperty({ description: 'unique customer reference' })
  @IsString()
  customerReference: string;

  @ApiProperty({
    example: 'SF895332826955L0',
    description: 'vnin generated with ussd code: *346*3*Your NIN*951641#',
  })
  @IsString()
  vnin: string;
}

export class LivenessCheckSeamfixVerificationDto {
  @ApiProperty({ description: 'unique customer reference' })
  @IsString()
  customerReference: string;

  @ApiProperty({
    example: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/',
    description: 'base64 image string',
  })
  @IsString()
  base64Image: string;
}

export class BvnSeamfixVerificationDto {
  @ApiProperty({ description: 'unique customer reference' })
  @IsString()
  customerReference: string;

  @ApiProperty({
    example: '12345678901',
    description: 'bvn number',
  })
  @IsString()
  bvn: string;
}

export class AccountNumberVerificationDto {
  @ApiProperty({ description: 'unique customer reference' })
  @IsString()
  customerReference: string;

  @ApiProperty({ example: '000013' })
  @IsString()
  bankCode: string;

  @ApiProperty({ example: '4566567545' })
  @IsString()
  accountNumber: string;
}
