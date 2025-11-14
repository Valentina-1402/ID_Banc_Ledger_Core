import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class SchoolablePaySessionQueryDto {
  @IsOptional()
  @IsString()
  schoolId?: string;
}

export class SchoolablePayTermQueryDto {
  @IsOptional()
  @IsString()
  sessionId?: string;
}

export class SchoolablePayClassroomQueryDto {
  @IsOptional()
  @IsString()
  sessionId?: string;

  @IsOptional()
  @IsString()
  archieved?: string;
}

export class SchoolablePaySubClassroomQueryDto {
  @IsNotEmpty()
  @IsString()
  classroomId: string;

  @IsOptional()
  @IsString()
  sessionId?: string;

  @IsOptional()
  @IsString()
  archieved?: string;
}

export class SchoolablePaySemesterQueryDto {
  @IsOptional()
  @IsString()
  schoolId?: string;
}
