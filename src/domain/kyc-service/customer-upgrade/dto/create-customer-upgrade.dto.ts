import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';
import {
  ACCOUNT_TYPE,
  BUSINESS_TYPE,
  ID_TYPE,
  TIER,
} from 'src/core/types/enums/kyc.service.enums';

export class CreateCustomerTier1UpgradeDto {
  @ApiProperty({
    type: String,
    description: 'unique customer reference',
    example: 'ysfdgrrwfgafs',
  })
  @IsString()
  @IsNotEmpty()
  customerReference!: string;

  @ApiProperty({
    type: String,
    description: 'nin number. required when bvn is not supplied',
    example: 'AA1234567890123B',
    required: false,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nin?: string;

  @ApiProperty({
    example: '1699998778363.jpg',
    required: false,
    description: 'required when nin is supplied',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  ninUrl!: string;

  @ApiProperty({
    type: String,
    example: '12345678901',
    required: false,
    description: 'required when nin is not supplied',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  bvn?: string;
}

export class CreateCustomerTier2UpgradeDto {
  @ApiProperty({
    type: String,
    description: 'unique customer reference',
    example: 'ysfdgrrwfgafs',
  })
  @IsString()
  @IsNotEmpty()
  customerReference!: string;

  @ApiProperty({ type: String, example: '0000000' })
  @IsString()
  @IsNotEmpty()
  walletAccountNumber!: string;

  @ApiProperty({
    enum: ACCOUNT_TYPE,
    enumName: 'ACCOUNT_TYPE',
    type: () => ACCOUNT_TYPE,
  })
  @IsEnum(ACCOUNT_TYPE)
  @IsNotEmpty()
  accountType!: ACCOUNT_TYPE;

  @ApiProperty({
    enum: ID_TYPE,
    enumName: 'ID_TYPE',
    type: () => ID_TYPE,
    example: 'nin',
  })
  @IsEnum(ID_TYPE)
  @IsNotEmpty()
  idType!: ID_TYPE;

  @ApiProperty({
    type: String,
    description: 'id number of selected id_type',
    example: 'AA1234567890123B',
  })
  @IsString()
  @IsNotEmpty()
  idNumber!: string;

  @ApiProperty({ example: '1699998778363.jpg' })
  @IsString()
  @IsNotEmpty()
  idUrl!: string;

  @ApiProperty({ example: '2023-09-28 07:12:47.017' })
  @Transform(({ value }) => value && new Date(value))
  @IsDate()
  @IsNotEmpty()
  dob!: Date;

  @ApiProperty({ type: String, example: '09067584635' })
  @IsString()
  @IsNotEmpty()
  phone!: string;

  @ApiProperty({ type: String, example: '12345678901' })
  @IsString()
  @IsNotEmpty()
  bvn!: string;
}

export class CreateCustomerTier3PersonalUpgradeDto {
  @ApiProperty({ type: String, description: 'unique customer reference' })
  @IsString()
  @IsNotEmpty()
  customerReference!: string;

  @ApiProperty({ type: String, example: '12345678901' })
  @IsString()
  preparedMeterNumber?: string;

  @ApiProperty({ example: '1699998778363.jpg' })
  @IsString()
  utilityBillUrl?: string;
}

export class CreateCustomerTier3BussinessUpgradeDto {
  @ApiProperty({ type: String, description: 'unique customer reference' })
  @IsString()
  @IsNotEmpty()
  customerReference!: string;

  @ApiProperty({ enum: BUSINESS_TYPE, type: () => BUSINESS_TYPE })
  @IsEnum(BUSINESS_TYPE)
  businessType?: BUSINESS_TYPE;

  @ApiProperty()
  @IsString()
  cacRnNumber?: string;

  @ApiProperty({ example: '1699998778363..jpg' })
  @IsString()
  cacCertificateUrl?: string;

  @ApiProperty({ example: '1699998778363..jpg' })
  @IsString()
  mematUrl?: string;

  @ApiProperty({ example: '1699998778363..jpg' })
  @IsString()
  formC02Url?: string;

  @ApiProperty({ example: '1699998778363..jpg' })
  @IsString()
  formC07Url?: string;

  @ApiProperty({ example: '1699998778363..jpg' })
  @IsString()
  businessNameCertificateUrl?: string;
}

export class CreateCustomerUpgrateNonLinearDto {
  @ApiProperty({ type: String, description: 'unique customer reference' })
  @IsString()
  customerReference: string;

  @ApiProperty({ type: String })
  @ValidateIf((o) => o.tier === TIER.TIER_TWO)
  @IsString()
  walletAccountNumber?: string;

  @ApiProperty({
    enum: ACCOUNT_TYPE,
    enumName: 'ACCOUNT_TYPE',
    type: () => ACCOUNT_TYPE,
  })
  @ValidateIf((o) => o.tier === TIER.TIER_TWO)
  @IsEnum(ACCOUNT_TYPE)
  accountType?: ACCOUNT_TYPE;

  @ApiProperty({
    enum: ID_TYPE,
    enumName: 'ID_TYPE',
    type: () => ID_TYPE,
  })
  @ValidateIf((o) => o.tier === TIER.TIER_ONE || o.tier === TIER.TIER_TWO)
  @IsEnum(ID_TYPE)
  idType?: ID_TYPE;

  @ApiProperty({ type: String })
  @ValidateIf((o) => o.tier === TIER.TIER_ONE || o.tier === TIER.TIER_TWO)
  @IsString()
  idNumber?: string;

  @ApiProperty({ example: '1699998778363.jpg' })
  @ValidateIf((o) => o.tier === TIER.TIER_ONE || o.tier === TIER.TIER_TWO)
  @IsString()
  idUrl?: string;

  @ApiProperty({ example: '2023-09-28 07:12:47.017' })
  @ValidateIf((o) => o.tier === TIER.TIER_TWO)
  @Transform(({ value }) => value && new Date(value))
  @IsDate()
  dob?: Date;

  @ApiProperty({ type: String, example: '09067584635' })
  @ValidateIf((o) => o.tier === TIER.TIER_TWO)
  @IsString()
  phone?: string;

  @ApiProperty({ type: String, example: '12345678901' })
  @ValidateIf((o) => o.tier === TIER.TIER_ONE || o.tier === TIER.TIER_TWO)
  @IsOptional()
  @IsString()
  bvn?: string;

  @ApiProperty({ type: String, example: '12345678901' })
  @ValidateIf(
    (o) =>
      o.tier === TIER.TIER_THREE && o.accountType === ACCOUNT_TYPE.PERSONAL,
  )
  @IsString()
  preparedMeterNumber?: string;

  @ApiProperty({ example: '1699998778363.jpg' })
  @ValidateIf((o) => o.tier === TIER.TIER_THREE)
  @IsString()
  utilityBillUrl?: string;

  @ApiProperty({ enum: BUSINESS_TYPE, type: () => BUSINESS_TYPE })
  @ValidateIf((o) => o.tier === TIER.TIER_THREE)
  @IsEnum(BUSINESS_TYPE)
  businessType?: BUSINESS_TYPE;

  @ApiProperty({ enum: TIER, type: () => TIER })
  @IsEnum(TIER)
  tier?: TIER;

  @ApiProperty()
  @ValidateIf(
    (o) =>
      o.tier === TIER.TIER_THREE && o.accountType === ACCOUNT_TYPE.BUSINESS,
  )
  @IsString()
  cacRnNumber?: string;

  @ApiProperty({ example: '1699998778363.jpg' })
  @ValidateIf(
    (o) =>
      o.tier === TIER.TIER_THREE && o.accountType === ACCOUNT_TYPE.BUSINESS,
  )
  @IsString()
  cacCertificateUrl?: string;

  @ApiProperty({ example: '1699998778363.jpg' })
  @ValidateIf(
    (o) =>
      o.tier === TIER.TIER_THREE && o.accountType === ACCOUNT_TYPE.BUSINESS,
  )
  @IsString()
  mematUrl?: string;

  @ApiProperty({ example: '1699998778363.jpg' })
  @ValidateIf(
    (o) =>
      o.tier === TIER.TIER_THREE && o.accountType === ACCOUNT_TYPE.BUSINESS,
  )
  @IsString()
  formC02Url?: string;

  @ApiProperty({ example: '1699998778363.jpg' })
  @ValidateIf(
    (o) =>
      o.tier === TIER.TIER_THREE && o.accountType === ACCOUNT_TYPE.BUSINESS,
  )
  @IsString()
  formC07Url?: string;

  @ApiProperty({ example: '1699998778363.jpg' })
  @ValidateIf(
    (o) =>
      o.tier === TIER.TIER_THREE && o.accountType === ACCOUNT_TYPE.BUSINESS,
  )
  @IsString()
  businessNameCertificateUrl?: string;
}
