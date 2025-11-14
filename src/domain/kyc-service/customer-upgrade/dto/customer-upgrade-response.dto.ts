import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsString,
  IsEnum,
  IsUrl,
  IsDate,
  IsUUID,
  IsArray,
} from 'class-validator';
import {
  ACCOUNT_TYPE,
  BUSINESS_TYPE,
  ID_TYPE,
  TIER,
  UPGRADE_REQUEST_STATUS,
} from 'src/core/types/enums/kyc.service.enums';
import { DocumentsVerificationResponseDTO } from '../../documents-verifications/dto/documents-verification-response.dto';
import { BaseResponse } from '../../common/response';
import { PaginationMeta } from '../../common/pagination';

export class CustomerUpgradeResponseDTO {
  @ApiProperty()
  @IsUUID()
  id: string;

  @ApiProperty({ type: String, description: 'unique customer reference' })
  @IsString()
  customerReference!: string;

  @ApiProperty({ type: String })
  @IsString()
  walletAccountNumber!: string;

  @ApiProperty({
    enum: ACCOUNT_TYPE,
    enumName: 'ACCOUNT_TYPE',
    type: () => ACCOUNT_TYPE,
  })
  @IsEnum(ACCOUNT_TYPE)
  accountType!: ACCOUNT_TYPE;

  @ApiProperty({
    enum: ID_TYPE,
    enumName: 'ID_TYPE',
    type: () => ID_TYPE,
  })
  @IsEnum(ID_TYPE)
  idType!: ID_TYPE;

  @ApiProperty({ type: String })
  @IsString()
  idNumber!: string;

  @ApiProperty({ example: 'https://source.unsplash.com/user/c_v_r/100x100' })
  @IsUrl()
  idUrl!: string;

  @ApiProperty({ example: '2023-09-28 07:12:47.017' })
  @Transform(({ value }) => value && new Date(value))
  @IsDate()
  dob!: Date;

  @ApiProperty({ type: String, example: '09067584635' })
  @IsString()
  phone!: string;

  @ApiProperty({
    enum: UPGRADE_REQUEST_STATUS,
    type: () => UPGRADE_REQUEST_STATUS,
  })
  @IsEnum(UPGRADE_REQUEST_STATUS)
  status!: UPGRADE_REQUEST_STATUS;

  @ApiProperty({ type: String, example: '12345678901' })
  @IsString()
  bvn!: string;

  @ApiProperty({ type: String, example: '12345678901' })
  @IsString()
  preparedMeterNumber?: string;

  @ApiProperty({ example: 'https://source.unsplash.com/user/c_v_r/100x100' })
  @IsUrl()
  utilityBillUrl?: string;

  @ApiProperty({ enum: BUSINESS_TYPE, type: () => BUSINESS_TYPE })
  @IsEnum(BUSINESS_TYPE)
  businessType?: BUSINESS_TYPE;

  @ApiProperty({ enum: TIER, type: () => TIER })
  @IsEnum(TIER)
  tier?: TIER;

  @ApiProperty()
  @IsString()
  cacRnNumber?: string;

  @ApiProperty({ example: 'https://source.unsplash.com/user/c_v_r/100x100' })
  @IsUrl()
  cacCertificateUrl?: string;

  @ApiProperty({ example: 'https://source.unsplash.com/user/c_v_r/100x100' })
  @IsUrl()
  mematUrl?: string;

  @ApiProperty({ example: 'https://source.unsplash.com/user/c_v_r/100x100' })
  @IsUrl()
  formC02Url?: string;

  @ApiProperty({ example: 'https://source.unsplash.com/user/c_v_r/100x100' })
  @IsUrl()
  formC07Url?: string;

  @ApiProperty({ example: 'https://source.unsplash.com/user/c_v_r/100x100' })
  @IsUrl()
  businessNameCertificateUrl?: string;

  @ApiProperty({ type: [DocumentsVerificationResponseDTO] })
  @IsArray()
  documentsVerifications?: [DocumentsVerificationResponseDTO];
}

export class CreateCustomerUpgradeResponseDTO extends BaseResponse {
  @ApiProperty({ type: () => CustomerUpgradeResponseDTO })
  data!: CustomerUpgradeResponseDTO;
}

export class CustomerUpgradesResponseDTO {
  @ApiProperty({ type: () => [CustomerUpgradeResponseDTO] })
  results!: [CustomerUpgradeResponseDTO];

  @ApiProperty({ type: () => PaginationMeta })
  meta: PaginationMeta;
}
export class GetCustomerUpgradesResponseDTO extends BaseResponse {
  @ApiProperty({ type: () => CustomerUpgradesResponseDTO })
  data!: CustomerUpgradesResponseDTO;
}
