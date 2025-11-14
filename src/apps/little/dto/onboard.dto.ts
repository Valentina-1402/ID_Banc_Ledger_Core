import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  LITTLE_APP_SCHOOL_ESTIMATED_POPULATION,
  LITTLE_APP_USER_ROLE,
} from 'src/core/types/enums/little.app.enums';

export class RegisterOrganizationOnLittleDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  organizationId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  schoolType: string;

  @IsEnum(LITTLE_APP_SCHOOL_ESTIMATED_POPULATION)
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    enum: Object.values(LITTLE_APP_SCHOOL_ESTIMATED_POPULATION),
  })
  estimatedPopulation: LITTLE_APP_SCHOOL_ESTIMATED_POPULATION;

  @IsBoolean()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: Boolean })
  enablePockedMoney: boolean;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  bvn?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  nin?: string;
}

class SettlementWalletDto {
  @ApiProperty({ required: true, type: String })
  accountNumber: string;

  @ApiProperty({ required: true, type: String })
  walletId: string;

  @ApiProperty({ required: true, type: String })
  littleWalletId: string;
}

export class RegisterOrganizationOnLittleResponse {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: false, type: () => SettlementWalletDto })
  settlementWallet?: SettlementWalletDto;
}

export class RegisterUserOnLittleDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  userId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  familyId: string;

  @IsEnum(LITTLE_APP_USER_ROLE)
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    enum: Object.values(LITTLE_APP_USER_ROLE),
  })
  userRole: LITTLE_APP_USER_ROLE;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  littleOrganizationId?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  dob?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  gender?: 'male' | 'female';
}

export class AddUserOnLittleDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  userId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  familyId: string;

  @IsEnum(LITTLE_APP_USER_ROLE)
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    enum: Object.values(LITTLE_APP_USER_ROLE),
  })
  userRole: LITTLE_APP_USER_ROLE;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  littleOrganizationId: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  dob?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  gender?: 'male' | 'female';
}

export class RegisterUserOnLittleResponse {
  @ApiProperty({ required: true, type: String })
  littleUerId: string;
}

export class ParentRegistrationInfoDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  emailAddress: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  familyName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  familyDescription: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  firstName: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  lastName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  phoneNumber?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  bvn?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  nin?: string;
}
export class ParentInfoDto {
  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  userId?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  familyId?: string;

  @IsOptional()
  @ApiProperty({ required: false, type: () => ParentRegistrationInfoDto })
  registrationInfo?: ParentRegistrationInfoDto;
}

export class OnboardParentOnLittleDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  littleOrganizationId: string;

  @IsNotEmpty()
  @ApiProperty({ required: true, type: () => ParentInfoDto })
  parent: ParentInfoDto;
}

export class LittleWalletDto {
  @ApiProperty({ required: true, type: String })
  accountNumber: string;

  @ApiProperty({ required: true, type: String })
  walletId: string;

  @ApiProperty({ required: true, type: String })
  littleWalletId: string;
}

export class NubanLittleWalletDto {
  @ApiProperty({ required: true, type: String })
  accountNumber: string;

  @ApiProperty({ required: true, type: String })
  walletId: string;

  @ApiProperty({ required: true, type: String })
  littleWalletId: string;

  @ApiProperty({ required: true, type: String })
  nubanAccountNumber: string;
}

export class OnboardParentOnLittleResponse {
  @ApiProperty({ required: true, type: String })
  familyId: string;

  @ApiProperty({ required: true, type: String })
  littleParentId: string;

  @ApiProperty({ required: true, type: () => LittleWalletDto })
  parentWallet: LittleWalletDto;
}

export class OnboardStaffOnLittleResponse {
  @ApiProperty({ required: true, type: String })
  userId: string;

  @ApiProperty({ required: true, type: String })
  littleStaffId: string;

  @ApiProperty({ required: true, type: () => NubanLittleWalletDto })
  staffWallet: NubanLittleWalletDto;
}

export class ChildInfoDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: false, type: String })
  emailAddress?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  firstName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  lastName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  phoneNumber?: string;
}
export class OnboardChildOnLittleDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  littleOrganizationId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  littleParentId: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  userId?: string;

  @IsOptional()
  @ApiProperty({ required: false, type: () => ChildInfoDto })
  registrationInfo?: ChildInfoDto;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  pin?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  dob: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  gender: 'male' | 'female';

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  nin?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  bvn?: string;
}

export class OnboardChildOnLittleResponse {
  @ApiProperty({ required: true, type: String })
  littleUserId: string;

  @ApiProperty({ required: true, type: () => LittleWalletDto })
  childWallet: LittleWalletDto;
}

export class ChildOnboardDto {
  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  userId?: string;

  @IsOptional()
  @ApiProperty({ required: false, type: () => ChildInfoDto })
  registrationInfo?: ChildInfoDto;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  dob: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  gender: 'male' | 'female';
}
export class OnboardUserOnLittleDto extends OnboardParentOnLittleDto {
  @IsNotEmpty()
  @ApiProperty({ required: true, type: () => ChildOnboardDto })
  child: ChildOnboardDto;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  classroomId?: string;
}

export class OnboardUserOnLittleResponse {
  @ApiProperty({ required: true, type: String })
  familyId: string;

  @ApiProperty({ required: true, type: String })
  littleParentId: string;

  @ApiProperty({ required: true, type: String })
  littleChildId: string;

  @ApiProperty({ required: true, type: String })
  childWalletId: string;
}

export class LittleLoginDto {
  @ApiProperty({ required: false, type: String })
  email?: string;

  @ApiProperty({ required: false, type: String })
  phone?: string;

  @ApiProperty({ required: true, type: String })
  password: string;

  @ApiProperty({ required: false, type: String })
  @IsOptional()
  deviceToken?: string;
}

export class LittleLoginParentInfoDto {
  @ApiProperty({ required: false, type: String })
  fullName!: string;

  @ApiProperty({ required: false, type: String })
  emailAddress!: string;

  @ApiProperty({ required: false, type: String })
  phoneNumber!: string;

  @ApiProperty({ required: false, type: String })
  gender!: string;

  @ApiProperty({ required: false, type: String })
  dob!: string;

  @ApiProperty({ required: false, type: String })
  role!: string;

  @ApiProperty({ required: false, type: String })
  bvn!: string;
}

export class LittleLoginResponse {
  @ApiProperty({ required: true, type: String })
  littleUserId: string;

  @ApiProperty({ required: true, type: String })
  userId: string;

  @ApiProperty({ required: true, type: String })
  familyId: string;

  @ApiProperty({ required: true, type: String })
  accessToken: string;

  @ApiProperty({ required: true, type: String })
  refreshToken: string;

  @ApiProperty({ required: true, type: LittleLoginParentInfoDto })
  parent?: LittleLoginParentInfoDto;

  @ApiProperty({ required: false, type: String })
  organizationId: string;

  @ApiProperty({ required: false, type: String })
  littleOrganizationId: string;
}

export class LittleLoginWithPhoneOtpDto {
  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  phoneNumber!: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  otpCode!: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  otpId!: string;

  @ApiProperty({ required: false, type: String })
  @IsOptional()
  deviceToken: string;
}

export class OpenOnboardParentOnLittleDto {
  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  emailAddress: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  littleOrganizationId: string;

  @ApiProperty({ required: false, type: String })
  nin?: string;

  @ApiProperty({ required: false, type: String })
  bvn?: string;
}

export class OpenOnboardParentOnLittleResponseDto {
  @ApiProperty({ required: true, type: String })
  userId: string;

  @ApiProperty({ required: true, type: String })
  familyId: string;

  @ApiProperty({ required: true, type: String })
  littleUserId: string;

  @ApiProperty({ required: true, type: String })
  walletId: string;

  @ApiProperty({ required: true, type: String })
  accountNumber: string;
}

export class OpenOnboardChildOnLittleDto {
  @ApiProperty({ required: true, type: String })
  littleOrganizationId: string;

  @ApiProperty({ required: true, type: String })
  firstName: string;

  @ApiProperty({ required: true, type: String })
  littleParentId: string;

  @ApiProperty({ required: false, type: String })
  lastName?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  dob: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  gender: 'male' | 'female';

  // @ApiProperty({ required: false, type: String })
  // nin?: string;

  // @ApiProperty({ required: false, type: String })
  // bvn?: string;
}

export class OpenOnboardChildOnLittleResponseDto {
  @ApiProperty({ required: true, type: String })
  littleUserId: string;

  @ApiProperty({ required: true, type: String })
  accountNumber: string;

  @ApiProperty({ required: true, type: String })
  providerAccountNumber: string;

  @ApiProperty({ required: true, type: String })
  accountName: string;

  @ApiProperty({ required: true, type: String })
  bankName: string;

  @ApiProperty({ required: true, type: String })
  walletId: string;

  @ApiProperty({ required: true, type: String })
  littleWalletId: string;
}

export class OpenChildCardTransactionLimitResponseDto {
  @ApiProperty({ required: true, type: Boolean })
  cardIssued: boolean;

  @ApiProperty({ required: true, type: String })
  dateIssued: string;

  @ApiProperty({ required: true, type: Number })
  spendingLimit: number;

  @ApiProperty({ required: true, type: String })
  interval: string;
}

export class OnboardStaffOnLittleDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  littleOrganizationId: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  userId?: string;

  @IsOptional()
  @ApiProperty({ required: false, type: () => ChildInfoDto })
  registrationInfo?: ChildInfoDto;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  pin: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  nin: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  gender: 'male' | 'female' | 'others';
}

export class UpdateChildOrParentOnLittleDto {
  @ApiProperty({ required: false, type: String })
  firstName?: string;

  @ApiProperty({ required: true, type: String })
  littleUserId: string;

  @ApiProperty({ required: false, type: String })
  lastName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  dob?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  gender?: 'male' | 'female';

  @ApiProperty({ required: false, type: String })
  familyId?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  status?: 'active' | 'graduated';

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  nin?: string;
}