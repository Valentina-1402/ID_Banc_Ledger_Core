import {
  Body,
  Controller,
  Delete,
  Get,
  Logger,
  Param,
  Post,
  Put,
  Query,
  UseFilters,
  UseInterceptors,
} from '@nestjs/common';
import { FamilyService } from './family.service';
import { CreateFamilyDto } from './dto/create.family.dto';
import {
  errorResponse,
  successResponse,
} from 'src/core/http/responses/common.response';
import {
  AddFamilyMemberByUserDto,
  CreateFamilyMemberDto,
} from './dto/create.family.member.dto';
import { UpdateFamilyDto } from './dto/update.family.dto';
import { AuditLog } from '../audit-log/audit-log.decorator';
import {
  AuditAuth,
  AuditLogEvents,
  AuditLogOutcomes,
} from '../audit-log/audit-log.constants';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtUserIdInterceptor } from 'src/core/interceptors/jwt.userid.interceptor';
import { FamilyResponse } from 'src/core/http/responses/models/family.response';
import { FamilyUserTypesResponse } from 'src/core/http/responses/models/family-user-types.response';
import { FamilyMemberResponse } from 'src/core/http/responses/models/family-member.response';
import FamilyModel from 'src/core/database/models/family.model';
import FamilyMemberModel from 'src/core/database/models/family-member.model';
import { UpdateFamilyMemberDto } from './dto/update.family.member.dto';
import { SentryInterceptor } from 'src/sentry.interceptor';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { HttpResourceQuery, PaginationQueryDto } from 'src/core/utils/paginator/query-dto';

@ApiTags('family')
@Controller('family')
@UseInterceptors(SentryInterceptor)
@UseFilters(BaseAppExceptionsFilter)
export class FamilyController {
  private logger = new Logger('FamilyController');

  constructor(private readonly familyService: FamilyService) {}

  @Get('/user-types')
  @ApiResponse({
    type: FamilyUserTypesResponse,
  })
  async getFamilyUserTypes() {
    try {
      const { family_user_types } =
        await this.familyService.getFamilyUserTypes();
      return successResponse(family_user_types);
    } catch (e) {
      return errorResponse({}, { message: e.message });
    }
  }

  @Get('/:familyId')
  @ApiParam({
    type: String,
    name: 'familyId',
  })
  @ApiResponse({
    type: FamilyResponse,
  })
  async getFamily(@Param('familyId') familyId: string) {
    try {
      const family = await this.familyService.getById(familyId);
      return successResponse(family);
    } catch (e) {
      return errorResponse(
        {},
        {
          message: e.message,
        },
      );
    }
  }

  @Put('/create')
  @ApiBody({
    type: CreateFamilyDto,
    description:
      'Create family input. UserID is not important if user is authenticated.',
  })
  @ApiResponse({
    type: FamilyResponse,
  })
  @AuditLog(AuditAuth.JWT, (response: FamilyModel) => {
    return {
      event: AuditLogEvents.FAMILY_CREATION,
      outcome: response ? AuditLogOutcomes.SUCCESS : AuditLogOutcomes.FAILED,
      description: response ? 'Created a family' : 'Could not create a family',
    };
  })
  @UseInterceptors(JwtUserIdInterceptor)
  async createFamily(@Body() data: CreateFamilyDto) {
    try {
      const family = await this.familyService.create(data);
      return successResponse(family);
    } catch (e) {
      return errorResponse(data, { message: e.message });
    }
  }

  @Post('/update')
  @ApiBody({
    type: UpdateFamilyDto,
    description: 'Update family information',
  })
  @ApiResponse({
    type: FamilyResponse,
  })
  @AuditLog(AuditAuth.JWT, (response: FamilyModel) => {
    return {
      event: AuditLogEvents.FAMILY_MODIFICATION,
      outcome: response ? AuditLogOutcomes.SUCCESS : AuditLogOutcomes.FAILED,
      description: response
        ? 'Modified family information'
        : 'Could not modify family',
    };
  })
  @UseInterceptors(JwtUserIdInterceptor)
  async updateFamily(@Body() data: UpdateFamilyDto) {
    try {
      const family = await this.familyService.update(data);
      return successResponse(family);
    } catch (e) {
      return errorResponse(data, { message: e.message });
    }
  }

  @Put('/member/add')
  @ApiBody({
    type: CreateFamilyMemberDto,
    description: 'Create family member input',
  })
  @ApiResponse({
    type: FamilyMemberResponse,
  })
  @AuditLog(AuditAuth.JWT, (response: FamilyMemberModel) => {
    const familyMemberName = response
      ? response.firstName + ' ' + response.lastName
      : '';

    return {
      event: AuditLogEvents.FAMILY_MEMBER_CREATION,
      outcome: response ? AuditLogOutcomes.SUCCESS : AuditLogOutcomes.FAILED,
      description: response
        ? `Added "${familyMemberName}" to family`
        : `Could not add "${familyMemberName}" to family`,
    };
  })
  async addFamilyMember(@Body() body: CreateFamilyMemberDto) {
    try {
      const member = await this.familyService.addFamilyMember(body);
      return successResponse(member);
    } catch (e) {
      return errorResponse(body, {
        message: e.message,
      });
    }
  }

  @Post('/member/:memberId')
  @ApiParam({
    type: String,
    name: 'memberId',
  })
  @ApiBody({
    type: UpdateFamilyMemberDto,
    description: 'Update family member input',
  })
  @ApiResponse({
    type: FamilyMemberResponse,
  })
  @AuditLog(AuditAuth.JWT, (response: FamilyMemberModel) => {
    const familyMemberName = response
      ? response.firstName + ' ' + response.lastName
      : '';

    return {
      event: AuditLogEvents.FAMILY_MEMBER_CREATION,
      outcome: response ? AuditLogOutcomes.SUCCESS : AuditLogOutcomes.FAILED,
      description: response
        ? `Updated "${familyMemberName}" member`
        : `Could not updated "${familyMemberName}"`,
    };
  })
  async updateFamilyMember(
    @Body() body: UpdateFamilyMemberDto,
    @Param('memberId') memberId: string,
  ) {
    try {
      const member = await this.familyService.updateFamilyMember(
        body,
        memberId,
      );
      return successResponse(member);
    } catch (e) {
      return errorResponse(body, {
        message: e.message,
      });
    }
  }

  @Delete('/member/remove/:memberId')
  @ApiParam({
    type: String,
    name: 'memberId',
  })
  @ApiResponse({
    type: FamilyMemberResponse,
  })
  @AuditLog(AuditAuth.JWT, (response: FamilyMemberModel) => {
    const familyMemberName = response
      ? response.firstName + ' ' + response.lastName
      : '';

    return {
      event: AuditLogEvents.FAMILY_MEMBER_CREATION,
      outcome: response ? AuditLogOutcomes.SUCCESS : AuditLogOutcomes.FAILED,
      description: response
        ? `Deleted "${familyMemberName}" from family.`
        : `Could not delete "${familyMemberName}" from family`,
    };
  })
  async removeFamilyMember(@Param('memberId') memberId: string) {
    try {
      const member = await this.familyService.deleteOne(memberId);
      return successResponse(member);
    } catch (e) {
      return errorResponse(
        {},
        {
          message: e.message,
        },
      );
    }
  }

  @Get('/members/:familyId')
  @ApiParam({
    type: String,
    name: 'familyId',
  })
  @ApiResponse({
    type: FamilyMemberResponse,
  })
  async getMembers(
    @Param('familyId') familyId: string,
    @Query() query: PaginationQueryDto,
  ) {
    try { 
      const queryInput = HttpResourceQuery.extractQuery(query);
      const members = await this.familyService.getPaginatedFamilyMembers({
        familyId,
        queryInput,
      });
      return members;
    } catch (e) {
      return errorResponse(
        {},
        {
          message: e.message,
        },
      );
    }
  }

  @Get('/member/:memberId')
  @ApiParam({
    type: String,
    name: 'memberId',
  })
  @ApiResponse({
    type: FamilyMemberResponse,
  })
  async getMember(@Param('memberId') memberId: string) {
    try {
      const member = await this.familyService.getFamilyMemberById(memberId);
      return successResponse(member);
    } catch (e) {
      return errorResponse(
        {},
        {
          message: e.message,
        },
      );
    }
  }

  @Post('/add-member/user-id')
  @ApiBody({
    type: AddFamilyMemberByUserDto,
  })
  @ApiQuery({
    type: String,
    name: 'type',
    enum: ['parent', 'child'],
  })
  @ApiOperation({
    description: 'Adds a parent or a child to a family from a user ID',
  })
  async addFamilyMemberByUser(
    @Body() data: AddFamilyMemberByUserDto,
    @Query() query: { type: string },
  ) {
    const response =
      query.type == 'parent'
        ? await this.familyService.addFamilyParent(data.familyId, data.userId)
        : await this.familyService.addFamilyChild(data.familyId, data.userId);
    return successResponse(response);
  }
}
