import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseFilePipeBuilder,
  Post,
  Query,
  UploadedFile,
  UseFilters,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { EmployeeAppAdminService } from './employee-app.service';
import {
  UpdatePayrollAppDto,
  UpdatePayrollAppDtoWithLogoDto,
} from './dto/employee-app.admin.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { VALID_IMAGE_UPLOADS_MIME_TYPES } from 'src/core/constants';
import { CustomUploadFileTypeValidator } from 'src/domain/kyc-service/common/validator';
import { successResponse } from 'src/core/http/responses/common.response';
import { FilterQueryOrder } from 'src/core/types/types';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';

@ApiTags('employee-app admin')
@Controller('admin/app/employee')
@ApiBearerAuth()
@ApiBasicAuth()
@UseFilters(BaseAppExceptionsFilter)
export class EmployeeAppAdminController {
  constructor(private readonly adminService: EmployeeAppAdminService) {}

  @Get('/payroll/apps')
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortField', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, type: String })
  @ApiQuery({ name: 'filter', required: false, type: String })
  async getAllEmployeeApps(
    @Query('page') page = 1,
    @Query('limit') limit = 50,
    @Query('sortField') sortField: string,
    @Query('sortOrder') sortOrder: 'ASC' | 'DESC',
    @Query('filter') filter: string,
  ) {
    const apps = await this.adminService.getEmployeeApps({
      page,
      limit,
      sortField,
      sortOrder,
      filter,
    });
    return successResponse(apps);
  }

  @Get('/payroll/app/:id')
  @ApiParam({
    type: String,
    name: 'id',
    description: 'A valid employee payroll app ID',
  })
  async getEmployeeApp(@Param('id') appId: string) {
    const app = await this.adminService.getEmployeeAppById(appId);
    return successResponse(app);
  }

  @Get('/payroll/app/employees/:id')
  @ApiParam({
    type: String,
    name: 'id',
    description: 'A valid employee payroll app ID',
  })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'pageNumber', required: false, type: Number })
  @ApiQuery({
    name: 'order',
    required: false,
    enum: Object.values(FilterQueryOrder),
  })
  @ApiQuery({ name: 'filterJsonUrlEncoded', required: false, type: String })
  async getEmployees(
    @Query() query: PaginationQueryDto,
    @Param('id') appId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const employees = await this.adminService.getEmployees(appId, queryInput);
    return successResponse(employees);
  }

  @Get('/payroll/app/employee/:id')
  @ApiParam({
    type: String,
    name: 'id',
    description: 'A valid employee ID',
  })
  async getEmployee(@Param('id') employeeId: string) {
    const response = await this.adminService.getEmployee(employeeId);
    return successResponse(response);
  }

  @Post('/payroll/app/:id')
  @ApiParam({
    type: String,
    name: 'id',
    description: 'A valid employee payroll app ID',
  })
  @ApiBody({
    type: UpdatePayrollAppDtoWithLogoDto,
    description: 'Update payroll app',
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('logo', {
      preservePath: true,
      storage: diskStorage({ destination: './uploads' }),
    }),
  )
  async updateEmployeeApp(
    @Param('id') appId: string,
    @Body() data: UpdatePayrollAppDto,
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addValidator(
          new CustomUploadFileTypeValidator({
            fileType: VALID_IMAGE_UPLOADS_MIME_TYPES,
          }),
        )
        .build({
          errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
          fileIsRequired: false,
        }),
    )
    logo?: Express.Multer.File,
  ) {
    const app = await this.adminService.updateEmployeeApp(appId, data, logo);
    return successResponse(app);
  }
}
