import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class AddParentToFamilyDto {
  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  userId?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  familyId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  studentId: string;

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
  phoneNumber?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  email?: string;
}

export class AddStudentToFamilyDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  familyId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  studentId: string;
}

export class MoveStudentToFamilyDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  familyId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  studentId: string;
}
class FamilyStudentProperty {
  @ApiProperty({ type: String })
  id: string;

  @ApiProperty({ type: String })
  surname: string;

  @ApiProperty({ type: String })
  firstName: string;

  @ApiProperty({ type: String })
  middleName?: string;

  @ApiProperty({ type: String })
  email?: string;

  @ApiProperty({ type: String })
  gender?: string;

  @ApiProperty({ type: String })
  schoolRegNumber: string;

  @ApiProperty({ type: String })
  schoolableRegNumber: string;

  @ApiProperty({ type: String })
  schoolId: string;

  @ApiProperty({ type: String })
  userId: string;

  @ApiProperty({ type: Boolean })
  isArchieved?: boolean;
}

class FamilyResponseProperty {
  @ApiProperty({ type: String })
  id: string;

  @ApiProperty({ type: String })
  name: string;

  @ApiProperty({ type: String })
  description: string;

  @ApiProperty({ type: String })
  walletId?: string;

  @ApiProperty({ type: Object })
  walletSnapshot?: object;
}

export class FamilyStudentResponse {
  @ApiProperty({ type: FamilyResponseProperty })
  family: FamilyResponseProperty;
  @ApiProperty({ type: FamilyStudentProperty })
  student: FamilyStudentProperty;
}
export class FamilyParentResponse {
  @ApiProperty({ type: String })
  parentId: string;
  @ApiProperty({ type: FamilyResponseProperty })
  family: FamilyResponseProperty;
  @ApiProperty({ type: FamilyStudentProperty })
  student: FamilyStudentProperty;
}

export class UpdateFamilyParentInformationDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  familyId: string;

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
  phoneNumber?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  email?: string;
}

export class CreateSchoolFamilyDto {
  @ApiProperty({ type: String, required: true })
  @IsString()
  @IsNotEmpty()
  familyName: string;

  @ApiProperty({ type: String, required: true })
  @IsString()
  @IsNotEmpty()
  familyDescription: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  familyId?: string;
}

export class DeleteSchoolFamilyMemberDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  familyId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  memberId: string;
}
