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
import { SchoolablePayK12Service } from './schoolablepay-k12.service';
import {
  ApiTags,
  ApiSecurity,
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiParam,
  ApiConsumes,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import {
  CreateSchoolablePayK12StafDto,
  CreateSchoolablePayK12StudentDto,
  QueryK12SessionDto,
  SchoolablePayK12RegistrationDto,
  UpdateSchoolablePayK12StafDto,
  UpdateSchoolablePayK12StudentDto,
} from '../dto/schoolablepay.k12.dto';
import { successResponse } from 'src/core/http/responses/common.response';
import { SchoolAuth } from '../decorator/schoolauth.decorator';
import { SchoolablePayTermQueryDto } from '../dto/schoolablepay.query.dto';
import {
  AddStudentToSchoolablePayGroup,
  CreateSchoolSessionSchoolablePayDto,
  CreateSchoolablePayGroup,
  RemoveStudentFromSchoolablePayGroup,
  UpdateSchoolSessionSchoolablePayDto,
  UpdateSchoolTermSchoolablePayDto,
  UpdateSchoolablePayGroup,
} from '../dto/schoolablepay.shared.dto';
import { SchoolablePayService } from '../schoolablepay.service';

@Controller('app/schoolablepay/k12')
@UseFilters(BaseAppExceptionsFilter)
@ApiTags('SchoolablePay app K12')
@ApiSecurity({
  'x-api-key': [],
})
export class SchoolablePayK12Controller {
  constructor(
    private readonly k12Service: SchoolablePayK12Service,
    private readonly schoolService: SchoolablePayService,
  ) {}

  @Put('register')
  @ApiBody({
    type: SchoolablePayK12RegistrationDto,
    description: 'Register a k12 school. OwnerId is optional.',
  })
  @ApiOperation({
    summary: 'Register a k12 school. Concept of school groups is enabled.',
  })
  async registerK12School(@Body() data: SchoolablePayK12RegistrationDto) {
    const school = await this.k12Service.registerK12School(data);

    return successResponse(school, {
      message: 'K12 school created successfully.',
    });
  }

  @Get()
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async getSchool(@SchoolAuth() schoolId: string) {
    const school = await this.k12Service.findById(schoolId);
    return successResponse(school, { message: 'Showing school information' });
  }

  @Put('/session')
  @ApiBody({
    type: CreateSchoolSessionSchoolablePayDto,
    description: 'Creates a session for this school',
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async createSession(
    @Body() data: CreateSchoolSessionSchoolablePayDto,
    @SchoolAuth() schoolId: string,
  ) {
    const session = await this.k12Service.createSchoolSession(data, schoolId);
    return successResponse(session, {
      message: 'Session created successfully.',
    });
  }

  @Get('/sessions')
  @ApiOperation({
    description: 'Fetches school session for K12',
  })
  @ApiQuery({
    type: String,
    name: 'active',
    enum: ['yes', 'no'],
    required: false,
  })
  async getSessions(
    @SchoolAuth() schoolId: string,
    @Query() query: QueryK12SessionDto,
  ) {
    const response = await this.k12Service.findAllSessions(schoolId, query);
    return successResponse(response);
  }

  @Post('/session/:sessionId')
  @ApiBody({
    type: UpdateSchoolSessionSchoolablePayDto,
  })
  @ApiOperation({
    description:
      'Updates K12 school session. You can set it to active and do much more.',
  })
  async updateSession(
    @Body() data: UpdateSchoolSessionSchoolablePayDto,
    @Param('sessionId') sessionId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.k12Service.updateSession(
      data,
      schoolId,
      sessionId,
    );
    return successResponse(response);
  }

  @Get('/terms')
  @ApiQuery({
    name: 'sessionId',
    type: String,
    required: false,
    description: 'To optionally get all the terms by session for this school.',
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async getTerms(
    @Query() query: SchoolablePayTermQueryDto,
    @SchoolAuth() schoolId: string,
  ) {
    const terms = await this.k12Service.findAllTerms(query, schoolId);
    return successResponse(terms, { message: 'Showing all terms.' });
  }

  @Get('/term/:termId')
  @ApiParam({
    type: String,
    name: 'termId',
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async findTerm(@Param('termId') termId: string) {
    const term = await this.k12Service.findTermById(termId);
    return successResponse(term);
  }

  @Post('/term/:termId')
  @ApiBody({
    type: UpdateSchoolTermSchoolablePayDto,
    description:
      'Update school term. You can set term to be active, change name and more.',
  })
  @ApiParam({
    type: String,
    name: 'termId',
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async updateTerm(
    @Param('termId') termId: string,
    @Body() data: UpdateSchoolTermSchoolablePayDto,
    @SchoolAuth() schoolId: string,
  ) {
    const term = await this.k12Service.updateSchoolTerm(termId, schoolId, data);
    return successResponse(term, {
      message: 'Term updated successfully',
    });
  }

  @Put('/staff')
  @ApiBody({
    type: CreateSchoolablePayK12StafDto,
  })
  @ApiOperation({
    description: 'Creates a staff for a school',
  })
  @ApiConsumes('application/json', 'multipart/form-data')
  async createSchoolStaff(
    @SchoolAuth() schoolId: string,
    @Body() data: CreateSchoolablePayK12StafDto,
  ) {
    const response = await this.k12Service.createStaff(schoolId, data);
    return successResponse(response);
  }

  @Post('/staff/:staffId')
  @ApiBody({
    type: UpdateSchoolablePayK12StafDto,
  })
  @ApiParam({
    type: String,
    name: 'staffId',
  })
  @ApiOperation({
    description: 'Updates a staff for a school',
  })
  @ApiConsumes('application/json', 'multipart/form-data')
  async updateSchoolStaff(
    @Param('staffId') staffId: string,
    @Body() data: UpdateSchoolablePayK12StafDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.k12Service.updateStaff(staffId, data, schoolId);
    return successResponse(response);
  }

  @Delete('/staff/:staffId')
  @ApiParam({
    type: String,
    name: 'staffId',
  })
  @ApiOperation({
    description: 'Soft delete a staff for a school',
  })
  async deleteSchoolStaff(
    @Param('staffId') staffId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.k12Service.deleteStaffById(staffId, schoolId);
    return successResponse(response);
  }

  @Get('/staff/roles')
  @ApiOperation({
    description: 'Gets avaliable staff roles',
  })
  async getSchoolStaffRoles() {
    const response = await this.k12Service.getStaffRoles();
    return successResponse(response);
  }

  @Get('/staff/:staffId')
  @ApiParam({
    type: String,
    name: 'staffId',
  })
  @ApiOperation({
    description: 'Gets a staff for a school by staff ID',
  })
  async getSchoolStaff(@Param('staffId') staffId: string) {
    const response = await this.k12Service.getStaffById(staffId);
    return successResponse(response);
  }

  @Get('/staffs')
  @ApiOperation({
    description: 'Fetches all staffs for a school',
  })
  async getSchoolStaffs(@SchoolAuth() schoolId: string) {
    const response = await this.k12Service.getStaffs(schoolId);
    return successResponse(response);
  }

  @Put('/group')
  @ApiBody({
    type: CreateSchoolablePayGroup,
  })
  @ApiOperation({
    description: 'Creates a school group',
  })
  async createSchoolGroup(
    @SchoolAuth() schoolId: string,
    @Body() data: CreateSchoolablePayGroup,
  ) {
    const response = await this.k12Service.createSchoolGroup(schoolId, data);
    return successResponse(response);
  }

  @Post('/group/:groupId')
  @ApiParam({
    name: 'groupId',
    type: String,
  })
  @ApiBody({
    type: UpdateSchoolablePayGroup,
  })
  @ApiOperation({
    description: 'Updates a school group',
  })
  async updateSchoolGroup(
    @Param('groupId') groupId: string,
    @Body() data: UpdateSchoolablePayGroup,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.k12Service.updateSchoolGroup(
      groupId,
      data,
      schoolId,
    );
    return successResponse(response);
  }

  @Get('/groups')
  @ApiOperation({
    description: 'Fetches all school groups',
  })
  async getGroups(@SchoolAuth() schoolId: string) {
    const response = await this.k12Service.getGroups(schoolId);
    return successResponse(response);
  }

  @Get('/group/:groupId')
  @ApiParam({
    name: 'groupId',
    type: String,
  })
  @ApiOperation({
    description: 'Fetches a single group',
  })
  async getGroupById(@Param('groupId') groupId: string) {
    const response = await this.k12Service.getGroupById(groupId);
    return successResponse(response);
  }

  @Put('/student')
  @ApiBody({
    type: CreateSchoolablePayK12StudentDto,
  })
  @ApiOperation({
    description: 'Create a student for k12 school',
  })
  async createStudent(
    @SchoolAuth() schoolId: string,
    @Body() data: CreateSchoolablePayK12StudentDto,
  ) {
    const response = await this.k12Service.createK12Student(data, schoolId);
    return successResponse(response);
  }

  @Get('/student/:studentId')
  @ApiParam({
    type: String,
    name: 'studentId',
    required: true,
  })
  async getStudentInformation(
    @Param('studentId') studentId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const student = await this.k12Service.getStudentById(studentId, schoolId);
    return successResponse(student, { message: 'Showing student information' });
  }

  @Get('/student/by-userid/:userId')
  @ApiOperation({
    summary: 'An endpoint to get a student by a user id',
  })
  @ApiParam({
    type: String,
    name: 'userId',
    required: true,
  })
  async getStudentByUserId(
    @Param('userId') userId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const student = await this.k12Service.getStudentByUserId(userId, schoolId);
    return successResponse(student, { message: 'Showing student information' });
  }

  @Post('/student/:studentId')
  @ApiParam({
    type: String,
    name: 'studentId',
    required: true,
  })
  @ApiBody({
    type: UpdateSchoolablePayK12StudentDto,
    description:
      'An endpoint to update a K12 student information. Including marking as graduated, archieved etc.',
  })
  @ApiOperation({
    description:
      'To use this endpoint, dont forget to add the apiKey to the x-api-key header.',
  })
  async updateStudent(
    @Body() body: UpdateSchoolablePayK12StudentDto,
    @Param('studentId') studentId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const student = await this.k12Service.updateK12Student(
      body,
      studentId,
      schoolId,
    );
    return successResponse(student, {
      message: 'Student updated successfully ',
    });
  }

  @Put('/group/student')
  @ApiBody({
    type: AddStudentToSchoolablePayGroup,
  })
  @ApiOperation({
    description: 'Adds a student to a school group',
  })
  async addStudentToGroup(
    @SchoolAuth() schoolId: string,
    @Body() data: AddStudentToSchoolablePayGroup,
  ) {
    const response = await this.k12Service.addStudentToGroup(schoolId, data);
    return successResponse(response);
  }

  @Get('/group/students/:groupId')
  @ApiParam({
    name: 'groupId',
    type: String,
  })
  @ApiOperation({
    description: 'Fetches all students within a group',
  })
  async getGroupStudents(
    @Param('groupId') groupId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.k12Service.getGroupStudents(groupId, schoolId);
    return successResponse(response);
  }

  @Delete('/group/student/:groupId')
  @ApiBody({
    type: RemoveStudentFromSchoolablePayGroup,
  })
  @ApiParam({
    name: 'groupId',
    type: String,
  })
  @ApiOperation({
    description: 'Removes a student from a school group',
  })
  async removeStudentFromGroup(
    @Param('groupId') groupId: string,
    @Body() data: RemoveStudentFromSchoolablePayGroup,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.k12Service.removeStudentFromGroup(
      groupId,
      data,
      schoolId,
    );
    return successResponse(response);
  }

  @Get('/group/products/:groupId')
  @ApiParam({
    type: String,
    name: 'groupId',
  })
  @ApiOperation({
    description: 'Fetch all products attached to a group',
  })
  async groupProducts(
    @Param('groupId') groupId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.k12Service.groupProducts(groupId, schoolId);
    return successResponse(response);
  }

  @Get('/classroom/products/:classroomId')
  @ApiParam({
    type: String,
    name: 'classroomId',
  })
  @ApiOperation({
    description: 'Fetch all products attached to a classroom',
  })
  async classroomProducts(
    @Param('classroomId') classroomId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.k12Service.classroomProducts(
      classroomId,
      schoolId,
    );
    return successResponse(response);
  }

  @Get('/group/discounts/:groupId')
  @ApiParam({
    type: String,
    name: 'groupId',
  })
  @ApiOperation({
    description: 'Fetch all discounts attached to a group',
  })
  async groupDiscounts(
    @Param('groupId') groupId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.k12Service.groupDiscounts(groupId, schoolId);
    return successResponse(response);
  }

  @Get('/classroom/discounts/:classroomId')
  @ApiParam({
    type: String,
    name: 'classroomId',
  })
  @ApiOperation({
    description: 'Fetch all discounts attached to a classroom',
  })
  async classroomDiscounts(
    @Param('classroomId') classroomId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.k12Service.classroomDiscounts(
      classroomId,
      schoolId,
    );
    return successResponse(response);
  }
}
