import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsArray,
} from 'class-validator';
import { PaginationQueryDto } from 'src/core/utils/paginator/query-dto';

export class CreateSchoolSessionSchoolablePayDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'Session Name',
  })
  sessionName: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: 'Session Alias',
  })
  sessionAlias?: string;
}

export class UpdateSchoolSessionSchoolablePayDto {
  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: 'Session Name',
  })
  sessionName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: 'Session Alias',
  })
  sessionAlias?: string;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: Boolean,
    example: false,
  })
  isActive?: boolean;
}

export class UpdateSchoolTermSchoolablePayDto {
  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: 'Term Name',
  })
  termName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: 'Term Alias',
  })
  termAlias?: string;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: Boolean,
    example: false,
  })
  isActive?: boolean;
}

export class CreateSchoolClassroomSchoolablePayDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: '9008820-3738hd-3uud2sbnkd',
    description: 'This should be a sessionId',
  })
  sessionId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'Classroom Name',
  })
  classroomName: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: 'Classroom Description',
  })
  description: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: '9008820-3738hd-3uud2sbnkd',
    description: 'This should be a classroomId (Optional)',
  })
  parentClassroomId?: string;
}

export class UpdateSchoolClassroomSchoolablePayDto {
  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: '9008820-3738hd-3uud2sbnkd',
    description: 'This should be a sessionId',
  })
  sessionId?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: false,
    type: String,
    example: 'Classroom Name',
  })
  classroomName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: 'Classroom Description',
  })
  description?: string;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: Boolean,
    example: false,
  })
  isArchieved?: boolean;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: Boolean,
    example: false,
    description:
      'This is useful if you want to set this classroom as a parent class',
  })
  setParent?: boolean;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: '9008820-3738hd-3uud2sbnkd',
    description:
      'This is useful if you want to set this classroom as an arm of a parent class',
  })
  setParentId?: string;
}

export class SchoolablePayParentInformationDto {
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
  middleName: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  gender: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  email: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  phoneNumber: string;
}

export class CreateSchoolCourseDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  name: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  code: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  description: string;
}

export class EnrollStudentToCourseDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  studentId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    required: true,
  })
  courseId: string;
}

export class UpdateSchoolCourseDto {
  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  name?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  code?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: String,
    required: false,
  })
  description?: string;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({
    type: Boolean,
    required: false,
  })
  archieved?: boolean;
}

export class CreateSchoolablePaySemesterDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'Semester Name',
  })
  semesterName: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: 'Semester Alias',
  })
  semesterAlias?: string;
}

export class UpdateSchoolablePaySemesterDto {
  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: 'Semester Name',
  })
  semesterName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: 'Semester Alias',
  })
  semesterAlias?: string;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: Boolean,
    example: false,
  })
  isActive?: boolean;
}

export class CreateSchoolablePayGroup {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: true })
  groupName: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: true })
  groupDescription: string;
}

export class UpdateSchoolablePayGroup {
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  groupName?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  groupDescription?: string;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({ type: Boolean, required: false, default: false })
  archieved?: boolean;
}

export class AddStudentToSchoolablePayGroup {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: true })
  groupId: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: true })
  studentId: string;
}

export class RemoveStudentFromSchoolablePayGroup {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: true })
  studentId: string;
}

export class AttachSchoolInvoiceDiscountDto {
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: 'discount ID',
    required: true,
  })
  discountId: string;

  @IsOptional()
  @IsArray()
  @ApiProperty({ type: String, required: true, isArray: true })
  termId: string[];

  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: 'Optional groupId',
    required: false,
  })
  groupId?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: 'Optional classroomId',
    required: false,
  })
  classroomId?: string;
}

export class SchoolablePayStudentClassroomDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: true })
  classroomId: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: true })
  studentId: string;
}

export class AttachClassroomDiscountDto {
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: 'discount ID',
    required: false,
  })
  discountId: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: true })
  sessionId: string;

  @IsNotEmpty()
  @IsArray()
  @ApiProperty({
    type: String,
    description: 'Should be an array of Term ID',
    required: false,
    isArray: true,
  })
  terms: string[];

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    type: String,
    description: 'Classroom ID',
    required: true,
  })
  classroomId: string;
}

export class FetchSchoolTransactionsDto extends PaginationQueryDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    type: String,
    description: 'Required tag',
    required: true,
    enum:['business', 'family', 'payroll']
  })
  tag: string;
}

export class AssignClassroomInvoiceToStudentsDto {
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: 'Invoice ID',
    required: true,
  })
  invoiceId: string;

  @IsNotEmpty()
  @IsArray()
  @ApiProperty({
    type: String,
    description: 'Should be an array containing student ID\'s',
    required: false,
    isArray: true,
  })
  students: string[];
}

export class CreateSchoolablePayBusinessLocationDto {
  @ApiProperty({ example: '64, Adewunmi Johnsone, Lagos, Nigeria' })
  @IsString()
  @IsNotEmpty()
  name: string;
}