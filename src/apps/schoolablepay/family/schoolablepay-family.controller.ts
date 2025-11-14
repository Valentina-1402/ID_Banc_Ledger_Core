/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseFilters,
} from '@nestjs/common';
import {
  ApiTags,
  ApiSecurity,
  ApiParam,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { SchoolablePayFamilyService } from './schoolablepay-family.service';
import { successResponse } from 'src/core/http/responses/common.response';
import {
  AddParentToFamilyDto,
  AddStudentToFamilyDto,
  CreateSchoolFamilyDto,
  DeleteSchoolFamilyMemberDto,
  FamilyParentResponse,
  FamilyStudentResponse,
  MoveStudentToFamilyDto,
  UpdateFamilyParentInformationDto,
} from './dto/index.dto';
import { SchoolAuth } from '../decorator/schoolauth.decorator';
import { FilterQueryOrder, PaginatedResponseWithJoins } from 'src/core/types/types';
import {
  PaginationQueryDto,
  HttpResourceQuery,
} from 'src/core/utils/paginator/query-dto';
import { UserResponse } from 'src/core/http/responses/models/user.response';
import { FamilyResponse } from 'src/core/http/responses/models/family.response';
import { TransactionByWalletDto } from 'src/domain/wallet/dto/wallet.dto';
import { FetchClassroomInvoicesDto } from '../dto/schoolablepay.invoice.dto';

@Controller('app/schoolablepay/family')
@UseFilters(BaseAppExceptionsFilter)
@ApiTags('SchoolablePay Family')
@ApiSecurity({
  'x-api-key': [],
})
export class SchoolablePayFamilyController {
  appService: any;
  constructor(private spFamilyService: SchoolablePayFamilyService) {}

  @Post('/create/family')
  @ApiBody({
    type: CreateSchoolFamilyDto,
    description: 'FamilyId is optional',
  })
  @ApiOperation({
    summary: 'An endpoint to create/add a family to a school.',
  })
  @ApiResponse({
    type: FamilyResponse,
  })
  async createSchoolFamily(
    @Body() body: CreateSchoolFamilyDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.spFamilyService.createSchoolFamily(
      body,
      schoolId,
    );
    return successResponse(response);
  }

  @Get('/:studentId')
  @ApiParam({
    name: 'studentId',
    type: String,
  })
  @ApiOperation({
    summary: 'An endpoint to get a student family',
  })
  @ApiResponse({
    type: FamilyStudentResponse,
  })
  async getStudentFamily(@Param('studentId') studentId: string) {
    const response = await this.spFamilyService.getStudentFamily(studentId);
    return successResponse(response);
  }

  @Get('/members/:familyId')
  @ApiParam({
    type: String,
    name: 'familyId',
  })
  @ApiOperation({
    summary: 'An endpoint to fetch family members tied to a student family',
  })
  async getStudentFamilyMembers(
    @Param('familyId') familyId: string,
    @Query() query: PaginationQueryDto,
    @SchoolAuth() schoolId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response = await this.spFamilyService.getFamilyMembers(
      {
        queryInput,
        familyId,
      },
      schoolId,
    );

    return response;
  }

  @Get('/:familyId/students')
  @ApiParam({
    type: String,
    name: 'familyId',
  })
  @ApiOperation({
    summary: 'An endpoint to list students in a family',
  })
  async getStudentsByFamilyId(
    @Param('familyId') familyId: string,
    @Query() query: PaginationQueryDto,
    @SchoolAuth() schoolId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response = await this.spFamilyService.getStudentsByFamilyId(
      {
        queryInput,
        familyId,
      },
      schoolId,
    );
    return response;
  }

  @Get('/info/:familyId')
  @ApiParam({
    type: String,
    name: 'familyId',
  })
  @ApiOperation({
    summary: 'An endpoint to fetch family information',
  })
  async getSchoolFamily(
    @Param('familyId') familyId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.spFamilyService.getFamily(familyId,
      schoolId,
    );

    return response;
  }

  @Post('/add/parent')
  @ApiBody({
    type: AddParentToFamilyDto,
  })
  @ApiOperation({
    summary:
      'An endpoint to add a parent to a family. It takes account of the student also.',
  })
  @ApiResponse({
    type: FamilyParentResponse,
  })
  async addParentToFamily(
    @Body() body: AddParentToFamilyDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.spFamilyService.addParentToFamily(
      body,
      schoolId,
    );
    return successResponse(response);
  }

  @Post('/add/student')
  @ApiBody({
    type: AddStudentToFamilyDto,
  })
  @ApiOperation({
    summary:
      'An endpoint to add a student to a family. It takes account of the parent also.',
  })
  @ApiResponse({
    type: FamilyStudentResponse,
  })
  async addStudentToFamily(
    @Body() body: AddStudentToFamilyDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.spFamilyService.addStudentToFamily(
      body,
      schoolId,
    );
    return successResponse(response);
  }

  @Post('/move-student')
  @ApiBody({
    type: MoveStudentToFamilyDto,
  })
  @ApiOperation({
    summary: 'An endpoint to move student to another family.',
  })
  @ApiResponse({
    type: FamilyStudentResponse,
  })
  async moveStudentToAnotherFamily(@Body() body: MoveStudentToFamilyDto) {
    const response = await this.spFamilyService.moveStudentToAnotherFamily(
      body,
    );
    return successResponse(response);
  }

  @Post('/update-family-parent/:userId')
  @ApiParam({
    type: String,
    name: 'userId',
  })
  @ApiBody({
    type: UpdateFamilyParentInformationDto,
  })
  @ApiOperation({
    summary: 'An endpoint to update a parent information',
  })
  @ApiResponse({
    type: UserResponse,
  })
  async updateFamilyInformation(
    @Param('userId') userId: string,
    @Body() body: UpdateFamilyParentInformationDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.spFamilyService.updateParentInformation(
      userId,
      body,
      schoolId,
    );
    return successResponse(response);
  }

  @Get('/school/families')
  @ApiOperation({
    summary: 'An endpoint to fetch families for a school.',
  })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'pageNumber', required: false, type: Number })
  @ApiQuery({
    name: 'order',
    required: false,
    enum: Object.values(FilterQueryOrder),
  })
  @ApiQuery({ name: 'filterJsonUrlEncoded', required: false, type: String })
  async getSchoolFamilies(
    @Query() query: PaginationQueryDto,
    @SchoolAuth() schoolId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response = await this.spFamilyService.getSchoolFamilies(
      queryInput,
      schoolId,
    );
    return response;
  }

  @Delete('/member')
  @ApiBody({
    type: DeleteSchoolFamilyMemberDto,
  })
  @ApiOperation({
    summary: 'An endpoint to delete a family member from a family',
  })
  async deleteSchoolFamilyMember(
    @Body() body: DeleteSchoolFamilyMemberDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.spFamilyService.deleteSchoolFamilyMember(
      body,
      schoolId,
    );

    return response;
  }

  @Delete('/:familyId')
  @ApiParam({
    type: String,
    name: 'familyId',
  })
  @ApiOperation({
    summary: 'An endpoint to delete a family',
  })
  async deleteSchoolFamily(
    @Param('familyId') familyId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.spFamilyService.deleteSchoolFamily(
      familyId,
      schoolId,
    );

    return response;
  }

  @Get('transactions/:familyId')
  @ApiParam({
    type: String,
    name: 'familyId',
  })
  @ApiOperation({
    summary: 'An endpoint to fetch all family wallet transactions',
  })
  async listFamilyWalletTransactions(
    @Param('familyId') familyId: string,
    @Query() query: PaginationQueryDto,
    @SchoolAuth() schoolId: string,
  ): Promise<PaginatedResponseWithJoins<TransactionByWalletDto>> {
    return this.spFamilyService.listFamilyWalletTransactions({
      query,
      familyId,
      schoolId,
    });
  }

  @Get('/invoices/:familyId')
  @ApiParam({
    type: String,
    name: 'familyId',
  })
  @ApiOperation({
    summary:
      'An endpoint to list all invoices for a family. Considering session or term',
  })
  async listFamilyInvoices(
    @Query() query: FetchClassroomInvoicesDto,
    @Param('familyId') familyId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response = await this.spFamilyService.listFamilyInvoices(
      {
        queryInput,
        familyId,
        sessionId: query.sessionId,
        termId: query.termId,
      },
      schoolId,
    );
    return successResponse(response);
  }
}
