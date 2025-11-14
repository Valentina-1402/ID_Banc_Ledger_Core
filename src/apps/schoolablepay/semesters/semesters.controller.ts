import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseFilters,
} from '@nestjs/common';
import {
  ApiTags,
  ApiSecurity,
  ApiBody,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { SchoolablePaySemesterService } from './semesters.service';
import { SchoolablePaySemesterQueryDto } from '../dto/schoolablepay.query.dto';
import { successResponse } from 'src/core/http/responses/common.response';
import { SchoolAuth } from '../decorator/schoolauth.decorator';
import {
  CreateSchoolablePaySemesterDto,
  UpdateSchoolablePaySemesterDto,
} from '../dto/schoolablepay.shared.dto';

@Controller('app/schoolablepay/semester')
@UseFilters(BaseAppExceptionsFilter)
@ApiTags('SchoolablePay semester')
@ApiSecurity({
  'x-api-key': [],
})
export class SchoolablePaySemesterController {
  constructor(private readonly semesterService: SchoolablePaySemesterService) {}

  @Get('/:semesterId')
  @ApiParam({
    type: String,
    name: 'semesterId',
  })
  async findSemester(@Param('semesterId') semesterId: string) {
    const semester = await this.semesterService.findSemesterById(semesterId);
    return successResponse(semester);
  }

  @Put()
  @ApiBody({
    type: CreateSchoolablePaySemesterDto,
    description: 'Creates a semester for a school',
  })
  async createSemester(
    @Body() data: CreateSchoolablePaySemesterDto,
    @SchoolAuth() schoolId: string,
  ) {
    const session = await this.semesterService.createSchoolSemester(
      data,
      schoolId,
    );
    return successResponse(session, {
      message: 'Semester created successfully.',
    });
  }

  @Get()
  @ApiQuery({
    name: 'schoolId',
    type: String,
    required: false,
    description:
      'To optionally get all the semesters for this school, you can add the school ID',
  })
  async getSemesters(@Query() query: SchoolablePaySemesterQueryDto) {
    const semesters = await this.semesterService.findAllSemesters(query);
    return successResponse(semesters, { message: 'Showing all semesters.' });
  }

  @Post('/:semesterId')
  @ApiBody({
    type: UpdateSchoolablePaySemesterDto,
    description:
      'Update school semester. You can set semester to be active, change name and more.',
  })
  @ApiParam({
    type: String,
    name: 'semesterId',
  })
  async updateSemester(
    @Param('semesterId') semesterId: string,
    @Body() data: UpdateSchoolablePaySemesterDto,
    @SchoolAuth() schoolId: string,
  ) {
    const semester = await this.semesterService.updateSchoolSemester(
      semesterId,
      schoolId,
      data,
    );
    return successResponse(semester, {
      message: 'Semester updated successfully',
    });
  }
}
