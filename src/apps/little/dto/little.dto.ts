import { ApiProperty } from '@nestjs/swagger';
import {
  LITTLE_APP_SCHOOL_ESTIMATED_POPULATION,
  LITTLE_APP_USER_ROLE,
  LITTLE_APP_USER_STATUS,
} from 'src/core/types/enums/little.app.enums';
import { LittleWalletDto } from './wallet.dto';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { UpdateOrganizationDto } from 'src/domain/organization/dto/organization.dto';
import { SettlementAccountDetailDTO } from 'src/domain/admin/pos-terminal/pos.dto';
import { LocationCheckType } from 'src/core/types/enums';

export class LittleUserDTO {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: String })
  familyId: string;

  @ApiProperty({ required: true, type: String })
  serialNumber?: string;

  @ApiProperty({ required: true })
  userId: string;

  @ApiProperty({ required: false })
  littleOrganizationId?: string;

  @ApiProperty({ required: true, enum: Object.values(LITTLE_APP_USER_ROLE) })
  userRole: string;

  @ApiProperty({ required: true, enum: Object.values(LITTLE_APP_USER_STATUS) })
  status: string;
}

export class GetLittleUsersByUserIdResponse {
  @ApiProperty({ required: true, type: () => LittleUserDTO, isArray: true })
  littleUsers: LittleUserDTO[];
}

export class LittleOrganizationDTO {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: String })
  organizationId: string;

  @ApiProperty({ required: true })
  name: string;

  @ApiProperty({ required: false })
  typeOfSchool?: string;

  @ApiProperty({
    required: true,
    enum: Object.values(LITTLE_APP_SCHOOL_ESTIMATED_POPULATION),
  })
  estimatePopulation: string;

  @ApiProperty({ required: false })
  address?: string;

  @ApiProperty({ required: false })
  slug?: string;
}

export class LittleParentInfoDto {
  @ApiProperty({ required: true, type: String })
  userId: string;

  @ApiProperty({ required: true, type: String })
  littleUserId: string;

  @ApiProperty({ required: true, type: String })
  fullName: string;

  @ApiProperty({ required: true, type: () => LittleWalletDto })
  parentWallet: LittleWalletDto;
}

export class LittleCardInfoDto {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: String })
  cardPan: string;

  @ApiProperty({ required: false, type: String })
  serialNumber?: string;

  @ApiProperty({ required: true, type: String })
  cardWalletId: string;
}

export class LittleCardInfoDto2 {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: String })
  cardPan: string;

  @ApiProperty({ required: true, type: String })
  cardHolderName: string;

  @ApiProperty({ required: false, type: String })
  serialNumber?: string;

  @ApiProperty({ required: true, type: String })
  cardWalletId: string;

  @ApiProperty({ required: true, type: String })
  status: string;
}

export class LittleChildInfoDto {
  @ApiProperty({ required: true, type: String })
  schoolId: string;

  @ApiProperty({ required: true, type: String })
  schoolName: string;

  @ApiProperty({
    required: true,
    type: () => LittleWalletDto,
    isArray: true,
  })
  wallets: LittleWalletDto[];

  @ApiProperty({ required: true, type: () => LittleCardInfoDto })
  card: LittleCardInfoDto;
}

export class LittleChildWalletInfo2Dto {
  @ApiProperty({ required: true, type: String })
  walletId: string;

  @ApiProperty({ required: true, type: String })
  littleWalletId: string;

  @ApiProperty({ required: true, type: String })
  accountNumber: string;

  @ApiProperty({ required: true, type: String })
  nubanAccount: string;

  @ApiProperty({ required: true, type: String })
  bankName: string;

  @ApiProperty({ required: true, type: Number })
  balance: number;

  @ApiProperty({ required: false, type: String })
  organizationId?: string;

  @ApiProperty({ required: false, type: Boolean, default: false })
  cardRequested?: boolean;
}

export class LittleChildInfo2Dto {
  @ApiProperty({ required: true, type: String })
  littleUserId: string;

  @ApiProperty({ required: true, type: String })
  userId: string;

  @ApiProperty({ required: true, type: String })
  fullName: string;

  @ApiProperty({ required: false, type: String })
  littleOrganizationId?: string;

  @ApiProperty({
    required: true,
    type: () => LittleChildWalletInfo2Dto,
    isArray: true,
  })
  wallets: LittleChildWalletInfo2Dto[];
}

export class LittleParentInfo2Dto {
  @ApiProperty({ required: true, type: String })
  userId: string;

  @ApiProperty({ required: true, type: String })
  littleUserId: string;

  @ApiProperty({ required: true, type: String })
  fullName: string;

  @ApiProperty({
    required: false,
    type: () => LittleChildWalletInfo2Dto,
    isArray: true,
  })
  wallets?: LittleChildWalletInfo2Dto[];
}

export class FamilyInfoResponse {
  @ApiProperty({ required: true, type: String })
  familyName: string;

  @ApiProperty({
    required: true,
    type: () => LittleParentInfoDto,
    isArray: true,
  })
  parents: LittleParentInfoDto[];

  @ApiProperty({
    required: true,
    type: () => LittleChildInfoDto,
    isArray: true,
  })
  children: LittleChildInfoDto[];
}

export class FamilyInfo2Response {
  @ApiProperty({ required: true, type: String })
  familyName: string;

  @ApiProperty({ required: true, type: String })
  familyId: string;

  @ApiProperty({
    required: true,
    type: () => LittleParentInfo2Dto,
    isArray: true,
  })
  parents: LittleParentInfo2Dto[];

  @ApiProperty({
    required: true,
    type: () => LittleChildInfo2Dto,
    isArray: true,
  })
  children: LittleChildInfo2Dto[];
}

class LittleOrganizationDetailDto {
  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  schoolType?: string;

  @ApiProperty({
    required: false,
    enum: LITTLE_APP_SCHOOL_ESTIMATED_POPULATION,
  })
  @IsString()
  @IsOptional()
  estimatedPopulation?: LITTLE_APP_SCHOOL_ESTIMATED_POPULATION;
}

export class UpdateLittleOrganizationDto {
  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsOptional()
  organizationId: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsOptional()
  ownerId: string;

  @ApiProperty({ required: false, type: () => LittleOrganizationDetailDto })
  little?: LittleOrganizationDetailDto;

  @ApiProperty({ required: false, type: () => UpdateOrganizationDto })
  schoolInfo?: UpdateOrganizationDto;
}

export class CreatePosProfileDTO {
  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  organizationId: string;

  @ApiProperty({
    type: () => SettlementAccountDetailDTO,
  })
  @IsNotEmpty()
  settlementAccount: SettlementAccountDetailDTO;

  @ApiProperty({
    type: 'string',
    required: false,
  })
  description?: string;

  @ApiProperty({
    type: 'string',
    required: true,
  })
  @IsNotEmpty()
  name: string;
}

export class CreatePosProfileResponse {
  @ApiProperty({
    type: 'string',
  })
  message!: string;

  @ApiProperty({
    type: 'string',
  })
  profileId!: string;
}

export class ConnectChildTFamilyDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  childUserId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  familyId: string;
}

export class ConnectChildTFamilyResponse {
  @ApiProperty({ required: true, type: String })
  message: string;
}

export class SwitchUserSchoolDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  littleUserId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  newOrganizationId: string;
}

export class SwitchUserSchoolResponse {
  @ApiProperty({ required: true, type: String })
  message: string;
}

export class CheckParentOnLittleDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  email?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  phone?: string;
}

export class LittleChildInfoSingleDto {
  @ApiProperty({ required: true, type: String })
  ownerId: string;

  @ApiProperty({ required: true, type: String })
  status: string;

  @ApiProperty({
    required: true,
    type: () => LittleWalletDto,
    isArray: true,
  })
  wallets: LittleWalletDto[];

  @ApiProperty({ required: true, type: () => LittleCardInfoDto2 })
  card: LittleCardInfoDto2;
}

export class LittleAppAggregateWalletBalanceQueryDto {
  @ApiProperty({ type: String, required: false })
  organizationId?: string;

  @ApiProperty({ type: String, required: false })
  ownerId?: string;
}

export class LittleAppAggregateWalletBalanceQueryResponseDto {
  @ApiProperty({ type: Number, required: false })
  balance: number;
}

export class LittleAccessLocationResponse {
  @ApiProperty({
    required: true,
    type: String,
  })
  id: string;

  @ApiProperty({
    required: true,
    type: String,
  })
  name: string;

  @ApiProperty({
    required: true,
    type: String,
  })
  organizationId: string;

  @ApiProperty({ required: true, type: String })
  businessName: string;
}

export class CreateLittleAppAttendanceDTO {
  @ApiProperty({
    required: true,
    enum: LocationCheckType,
    example: 'check-in | check-out',
  })
  @IsString()
  @IsNotEmpty()
  type: LocationCheckType;

  @ApiProperty({
    required: true,
    type: String,
    example: '1a503c96-eba2-4fed-9190-32d338fcd315',
  })
  @IsString()
  @IsNotEmpty()
  accessLocationId: string;

  @ApiProperty({
    required: true,
    type: String,
    example: '560b46b4-ff42-434a-9f56-88029bdf37bf',
  })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({
    required: true,
    type: String,
    example: '1a503c96-eba2-4fed-9190-32d338fcd315',
  })
  @IsString()
  @IsNotEmpty()
  organizationId: string;
}

export class CreateLittleAppAttendanceResponseDTO {
  @ApiProperty({
    required: true,
    type: String,
    example: '1a503c96-eba2-4fed-9190-32d338fcd315',
  })
  @IsString()
  @IsNotEmpty()
  attendanceId: string;

  @ApiProperty({
    required: true,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({
    required: true,
    type: String,
  })
  time: string;
}

export class LittleStaffInfoDto {
  @ApiProperty({ required: true, type: String })
  littleUserId: string;

  @ApiProperty({ required: true, type: String })
  userId: string;

  @ApiProperty({ required: true, type: String })
  fullName: string;

  @ApiProperty({ required: false, type: String })
  littleOrganizationId?: string;

  @ApiProperty({
    required: true,
    type: () => LittleChildWalletInfo2Dto,
    isArray: true,
  })
  wallets: LittleChildWalletInfo2Dto[];
}

export class LittleStudentClassroomDto {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: String })
  name: string;

  @ApiProperty({ required: true, type: String })
  description: string;
}

export class LittleStudentInformationDto {
  @ApiProperty({ required: true, type: String })
  studentId: string;

  @ApiProperty({ required: true, type: String })
  schoolName: string;

  @ApiProperty({ required: true, type: String })
  schoolType: string;

  @ApiProperty({ required: true, type: String })
  firstName: string;

  @ApiProperty({ required: true, type: String })
  lastName: string;

  @ApiProperty({ required: true, type: String })
  regNumber: string;

  @ApiProperty({ required: true, type: String, isArray: true })
  classrooms: LittleStudentClassroomDto[];
}