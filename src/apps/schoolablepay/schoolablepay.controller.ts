import {
  Body,
  Controller,
  Delete,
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
  ApiOperation,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import {
  CreateSchoolablePayTertiaryStudentDto,
  SchoolablePayTertiaryRegistrationDto,
  UpdateSchoolablePayTertiaryStudentDto,
} from './dto/schoolablepay.tertiary.dto';
import { SCHOOL_TRANSACTIONS_TYPES, SchoolablePayService } from './schoolablepay.service';
import { successResponse } from 'src/core/http/responses/common.response';
import {
  CreateSchoolClassroomSchoolablePayDto,
  CreateSchoolCourseDto,
  CreateSchoolSessionSchoolablePayDto,
  EnrollStudentToCourseDto,
  FetchSchoolTransactionsDto,
  SchoolablePayStudentClassroomDto,
  UpdateSchoolClassroomSchoolablePayDto,
  UpdateSchoolCourseDto,
  UpdateSchoolSessionSchoolablePayDto,
} from './dto/schoolablepay.shared.dto';
import {
  SchoolablePayClassroomQueryDto,
  SchoolablePaySessionQueryDto,
  SchoolablePaySubClassroomQueryDto,
} from './dto/schoolablepay.query.dto';
import { SchoolAuth } from './decorator/schoolauth.decorator';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';

@Controller('app/schoolablepay')
@UseFilters(BaseAppExceptionsFilter)
@ApiTags('SchoolablePay app')
@ApiSecurity({
  'x-api-key': [],
})
export class SchoolablePayController {
  constructor(private readonly appService: SchoolablePayService) {}

  @Put('/register/tertiary')
  @ApiBody({
    type: SchoolablePayTertiaryRegistrationDto,
    description: 'Register a tertiary school. OwnerId is optional.',
  })
  async registerTertiarySchool(
    @Body() data: SchoolablePayTertiaryRegistrationDto,
  ) {
    const school = await this.appService.registerTertiarySchool(data);

    return successResponse(school, {
      message: 'Tertiary school created successfully.',
    });
  }

  @Get('/school')
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async getSchool(@SchoolAuth() schoolId: string) {
    const school = await this.appService.findById(schoolId);
    return successResponse(school, { message: 'Showing school information' });
  }

  @Put('/session')
  @ApiBody({
    type: CreateSchoolSessionSchoolablePayDto,
    description: 'Creates a session for a school',
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async createSession(
    @Body() data: CreateSchoolSessionSchoolablePayDto,
    @SchoolAuth() schoolId: string,
  ) {
    const session = await this.appService.createSchoolSession(data, schoolId);
    return successResponse(session, {
      message: 'Session created successfully.',
    });
  }

  @Get('/sessions')
  @ApiQuery({
    name: 'schoolId',
    type: String,
    required: false,
    description:
      'To optionally get all the session for this school, you can add the school ID',
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async getSessions(@Query() query: SchoolablePaySessionQueryDto) {
    const sessions = await this.appService.findAllSessions(query);
    return successResponse(sessions, { message: 'Showing all sessions.' });
  }

  @Post('/session/:sessionId')
  @ApiBody({
    type: UpdateSchoolSessionSchoolablePayDto,
    description:
      'Update school session. You can set session to be active, change name and more.',
  })
  @ApiParam({
    type: String,
    name: 'sessionId',
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async updateSession(
    @Param('sessionId') sessionId: string,
    @Body() data: UpdateSchoolSessionSchoolablePayDto,
    @SchoolAuth() schoolId: string,
  ) {
    const session = await this.appService.updateSchoolSession(
      sessionId,
      schoolId,
      data,
    );
    return successResponse(session, {
      message: 'Session updated successfully',
    });
  }

  @Get('/session/:sessionId')
  @ApiParam({
    type: String,
    name: 'sessionId',
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async findSession(@Param('sessionId') sessionId: string) {
    const session = await this.appService.findSessionById(sessionId);
    return successResponse(session);
  }

  @Put('/classroom')
  @ApiBody({
    type: CreateSchoolClassroomSchoolablePayDto,
    description: 'Creates a classroom for a school',
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async createClassroom(
    @Body() data: CreateSchoolClassroomSchoolablePayDto,
    @SchoolAuth() schoolId: string,
  ) {
    const classroom = await this.appService.createSchoolClassroom(
      data,
      schoolId,
    );
    return successResponse(classroom, {
      message: 'Classroom created successfully.',
    });
  }

  @Post('/classroom/:classroomId')
  @ApiBody({
    type: UpdateSchoolClassroomSchoolablePayDto,
    description:
      'Update school classroom. You can set classroom to be a parent, change name and more.',
  })
  @ApiParam({
    type: String,
    name: 'classroomId',
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async updateClassroom(
    @Param('classroomId') classroomId: string,
    @Body() data: UpdateSchoolClassroomSchoolablePayDto,
    @SchoolAuth() schoolId: string,
  ) {
    const classroom = await this.appService.updateSchoolClassroom(
      classroomId,
      data,
      schoolId,
    );
    return successResponse(classroom, {
      message: 'Classroom updated successfully',
    });
  }

  @Get('/classroom/:classroomId')
  @ApiParam({
    type: String,
    name: 'classroomId',
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async findClassroom(
    @Param('classroomId') classroomId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const classroom = await this.appService.findClassroomById(
      classroomId,
      schoolId,
    );
    return successResponse(classroom);
  }

  @Get('/classrooms')
  @ApiQuery({
    name: 'sessionId',
    type: String,
    required: false,
  })
  @ApiQuery({
    name: 'archieved',
    type: String,
    required: false,
    enum: ['yes', 'no'],
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async getAllClassrooms(
    @Query() query: SchoolablePayClassroomQueryDto,
    @SchoolAuth() schoolId: string,
  ) {
    const classrooms = await this.appService.findAllClassrooms(query, schoolId);
    return successResponse(classrooms, { message: 'Showing all classrooms.' });
  }

  @Get('/sub/classrooms')
  @ApiQuery({
    name: 'classroomId',
    type: String,
    required: true,
    description: 'This is a parent classroom ID',
  })
  @ApiQuery({
    name: 'sessionId',
    type: String,
    required: false,
  })
  @ApiQuery({
    name: 'archieved',
    type: String,
    required: false,
    enum: ['yes', 'no'],
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async getAllSubClassrooms(
    @Query() query: SchoolablePaySubClassroomQueryDto,
    @SchoolAuth() schoolId: string,
  ) {
    const classrooms = await this.appService.findAllSubClassrooms(
      query,
      schoolId,
    );
    return successResponse(classrooms, {
      message: 'Showing all sub classrooms.',
    });
  }

  @Put('/student/tertiary')
  @ApiBody({
    type: CreateSchoolablePayTertiaryStudentDto,
    description: 'An endpoint to add a student to a tertiary school',
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async createTertiaryStudent(
    @Body() body: CreateSchoolablePayTertiaryStudentDto,
    @SchoolAuth() schoolId: string,
  ) {
    const student = await this.appService.createTertiaryStudent(body, schoolId);
    return successResponse(student, {
      message: 'Student created successfully ',
    });
  }

  @Post('/student/tertiary/:studentId')
  @ApiParam({
    type: String,
    name: 'studentId',
    required: true,
  })
  @ApiBody({
    type: UpdateSchoolablePayTertiaryStudentDto,
    description:
      'An endpoint to update a tertiary student information. Including marking as graduated, archieved etc.',
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async updateTertiaryStudent(
    @Body() body: UpdateSchoolablePayTertiaryStudentDto,
    @Param('studentId') studentId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const student = await this.appService.updateTertiaryStudent(
      body,
      studentId,
      schoolId,
    );
    return successResponse(student, {
      message: 'Student updated successfully ',
    });
  }

  @Get('/student/tertiary/:studentId')
  @ApiParam({
    type: String,
    name: 'studentId',
    required: true,
  })
  async getStudentInformation(@Param('studentId') studentId: string) {
    const student = await this.appService.getTertiaryStudentById(studentId);
    return successResponse(student, { message: 'Showing student information' });
  }

  @Put('/tertiary/course')
  @ApiBody({
    type: CreateSchoolCourseDto,
    description: 'Creates a course for tertiary institutions',
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async createTertiaryCourse(
    @Body() data: CreateSchoolCourseDto,
    @SchoolAuth() schoolId: string,
  ) {
    const course = await this.appService.createTertiaryCourse(data, schoolId);
    return successResponse(course, { message: 'Course created successfully.' });
  }

  @Post('/course/enroll')
  @ApiBody({
    type: EnrollStudentToCourseDto,
    description: 'Enrolls a student to a course',
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async enrollStudentToCourse(
    @Body() data: EnrollStudentToCourseDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.appService.enrollStudentToCourse(
      data,
      schoolId,
    );
    return successResponse(response, {
      message: 'Student enrolled sucessfully.',
    });
  }

  @Get('/courses')
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async getCourses(@SchoolAuth() schoolId: string) {
    const courses = await this.appService.getCourses(schoolId);
    return successResponse(courses, {
      message: 'Showing all courses for this school.',
    });
  }

  @Get('/students')
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async getStudents(@SchoolAuth() schoolId: string) {
    const students = await this.appService.getStudents(schoolId);
    return successResponse(students, {
      message: 'Showing all students for this school.',
    });
  }

  @Get('/course/:courseId')
  @ApiParam({
    type: String,
    name: 'courseId',
    required: true,
  })
  async getCourseById(@Param('courseId') courseId: string) {
    const course = await this.appService.getCourseById(courseId);
    return successResponse(course, { message: 'Showing course information.' });
  }

  @Post('/course/:courseId')
  @ApiParam({
    type: String,
    name: 'courseId',
    required: true,
  })
  @ApiBody({
    type: UpdateSchoolCourseDto,
    description: 'Updates a course. Can rename, and also set as archieve.',
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async updateCourse(
    @Body() data: UpdateSchoolCourseDto,
    @SchoolAuth() schoolId: string,
    @Param('courseId') courseId: string,
  ) {
    const course = await this.appService.updateCourse(courseId, schoolId, data);
    return successResponse(course, { message: 'Course updated successfully.' });
  }

  @Delete('/course/:courseId')
  @ApiParam({
    type: String,
    name: 'courseId',
    required: true,
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async removeCourse(
    @SchoolAuth() schoolId: string,
    @Param('courseId') courseId: string,
  ) {
    const course = await this.appService.removeCourse(courseId, schoolId);
    return successResponse(course, { message: 'Course deleted successfully.' });
  }

  @Put('/student/classroom')
  @ApiBody({
    type: SchoolablePayStudentClassroomDto,
  })
  @ApiOperation({
    summary: 'An endpoint to add a student to a classroom',
  })
  async addStudentToClassroom(
    @Body() body: SchoolablePayStudentClassroomDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.appService.addStudentToClassroom(
      body,
      schoolId,
    );
    return successResponse(response, {
      message: 'Student added to classroom successfully ',
    });
  }

  @Delete('/student/classroom')
  @ApiBody({
    type: SchoolablePayStudentClassroomDto,
  })
  @ApiOperation({
    summary: 'An endpoint to remove a student from a classroom',
  })
  async removeStudentFromClassroom(
    @Body() body: SchoolablePayStudentClassroomDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.appService.removeStudentFromClassroom(
      body,
      schoolId,
    );
    return successResponse(response, {
      message: 'Student removed from classroom successfully ',
    });
  }

  @Get('classroom/students/:classroomId')
  @ApiParam({
    type: String,
    name: 'classroomId',
  })
  @ApiOperation({
    summary: 'An endpoint to list all classroom students',
  })
  async listClassroomStudents(
    @Param('classroomId') classroomId: string,
    @Query() query: PaginationQueryDto,
    @SchoolAuth() schoolId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      $and: [
        {
          classroomId,
          schoolId,
        },
      ],
    });
    return this.appService.listClassroomStudents({
      queryInput: mergedInput,
    });
  }

  @Get('/school/transactions')
  @ApiQuery({
    type: String,
    name: 'tag',
    enum: Object.values(SCHOOL_TRANSACTIONS_TYPES)
  })
  @ApiOperation({
    summary:
      'An endpoint to list all transactions for a school',
  })
  async listSchoolTransactions(
    @Query() query: FetchSchoolTransactionsDto,
    @SchoolAuth() schoolId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response = await this.appService.getSchoolTransactions(
      {
        queryInput,
        tag: query.tag,
      },
      schoolId,
    );
    return successResponse(response);
  }
}
