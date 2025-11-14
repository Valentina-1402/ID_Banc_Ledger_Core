import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseFilePipeBuilder,
  Post,
  Put,
  Query,
  UploadedFile,
  UseFilters,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import {
  ActivateEmployeeDto,
  ChangeEmployeeStatusDto,
  DebitEmployerWalletDto,
  EmployeeAppAggregateWalletBalanceQueryDto,
  EmployeeAppVirtualPaymentRequestDto,
  EmployeeTransferFromWalletDto,
  RegisterEmployeeDto,
  RegisterEmployerDto,
  RegisterEmployerWithUtilityBillDto,
  RegisterPayrollAppDto,
  RegisterPayrollAppWithLogoDto,
  TransferFromWalletDto,
  TransferToEmployeeWalletDto,
  UpdateEmployeeDto,
  UpdateEmployerDto,
  UpdateEmployerWithUtilityBillDto,
  UpdatePayrollAppDto,
} from './dto/employee-app.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { EmployeeAppService } from './employee.service';
import { successResponse } from 'src/core/http/responses/common.response';
import { ExternalPayrollAppAuth } from './auth/external-app.auth';
import { EmployeeAppWalletService } from './wallet/employee.wallet.service';
import { diskStorage } from 'multer';
import { CustomUploadFileTypeValidator } from 'src/domain/kyc-service/common/validator';
import { VALID_IMAGE_UPLOADS_MIME_TYPES } from 'src/core/constants';
import { FilterQueryOrder } from 'src/core/types/types';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';

@Controller('app/employee')
@UseFilters(BaseAppExceptionsFilter)
@ApiTags('app/employee')
@ApiSecurity({
  'x-api-key': [],
})
export class EmployeeAppController {
  constructor(
    private readonly appService: EmployeeAppService,
    private readonly walletService: EmployeeAppWalletService,
  ) {}

  @Put('/payroll/register')
  @ApiBody({
    type: RegisterPayrollAppWithLogoDto,
    description: 'Register External payroll app on Employee App',
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('logo', {
      preservePath: true,
      storage: diskStorage({ destination: './uploads' }),
    }),
  )
  async registerPayrollApp(
    @Body() body: RegisterPayrollAppDto,
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addValidator(
          new CustomUploadFileTypeValidator({
            fileType: VALID_IMAGE_UPLOADS_MIME_TYPES,
          }),
        )
        .build({
          errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        }),
    )
    logo: Express.Multer.File,
  ) {
    const app = await this.appService.registerExternalApp(body, logo);
    return successResponse(app);
  }

  @Post('/payroll/:appId')
  @ApiParam({
    type: String,
    name: 'appId',
  })
  @ApiBody({
    type: UpdatePayrollAppDto,
    description: 'Updates a payroll app',
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('logo', {
      preservePath: true,
      storage: diskStorage({ destination: './uploads' }),
    }),
  )
  async updatePayrollApp(
    @Body() body: UpdatePayrollAppDto,
    @Param('appId') appId: string,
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
    const app = await this.appService.updateExternalApp(appId, body, logo);
    return successResponse(app);
  }

  @Put('/payroll/employer')
  @ApiBody({
    type: RegisterEmployerWithUtilityBillDto,
    description: 'Register an employer',
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('utilityBill', {
      preservePath: true,
      storage: diskStorage({ destination: './uploads' }),
    }),
  )
  async createEmployer(
    @Body() body: RegisterEmployerDto,
    @ExternalPayrollAppAuth() payrollApiKey: string,
    // @UploadedFile(
    //   new ParseFilePipeBuilder()
    //     .addValidator(
    //       new CustomUploadFileTypeValidator({
    //         fileType: VALID_IMAGE_UPLOADS_MIME_TYPES,
    //       }),
    //     )
    //     .build({
    //       errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
    //       fileIsRequired: false,
    //     }),
    // )
    // utilityBill?: Express.Multer.File,
  ) {
    const employer = await this.appService.registerEmployer(
      body,
      payrollApiKey,
      // utilityBill,
    );
    return successResponse(employer);
  }

  @Post('/payroll/employer/:id')
  @ApiParam({
    type: String,
    name: 'id',
    description: 'A valid employer ID',
  })
  @ApiBody({
    type: UpdateEmployerWithUtilityBillDto,
    description: 'Update an employer',
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('utilityBill', {
      preservePath: true,
      storage: diskStorage({ destination: './uploads' }),
    }),
  )
  async updateEmployer(
    @Param('id') employerId: string,
    @Body() body: UpdateEmployerDto,
    @ExternalPayrollAppAuth() payrollApiKey: string,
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
    utilityBill?: Express.Multer.File,
  ) {
    const employer = await this.appService.updateEmployer(
      employerId,
      body,
      payrollApiKey,
      utilityBill,
    );
    return successResponse(employer);
  }

  @Get('/payroll/employer/:id')
  @ApiParam({
    type: String,
    name: 'id',
    description: 'A valid employer ID',
  })
  async getEmployer(
    @Param('id') employerId: string,
    @ExternalPayrollAppAuth() payrollApiKey: string,
  ) {
    const employer = await this.appService.getEmployer(
      employerId,
      payrollApiKey,
    );
    return successResponse(employer);
  }

  @Get('/payroll/employers')
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'pageNumber', required: false, type: Number })
  @ApiQuery({
    name: 'order',
    required: false,
    enum: Object.values(FilterQueryOrder),
  })
  @ApiQuery({ name: 'filterJsonUrlEncoded', required: false, type: String })
  async getPayrollEmployers(
    @Query() query: PaginationQueryDto,
    @ExternalPayrollAppAuth() payrollApiKey: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const employers = await this.appService.getEmployers(
      payrollApiKey,
      queryInput,
    );
    return successResponse(employers);
  }

  @Put('/payroll/employee')
  @ApiBody({
    type: RegisterEmployeeDto,
    description: 'Creates an employee',
  })
  async createEmployee(@Body() body: RegisterEmployeeDto) {
    const employee = await this.appService.registerEmployee(body);
    return successResponse(employee);
  }

  @Post('/payroll/employee/:employeeId')
  @ApiParam({
    type: String,
    name: 'employeeId',
    description: 'A valid employee ID',
  })
  @ApiBody({
    type: UpdateEmployeeDto,
    description: 'Updates an employee',
  })
  async updateEmployee(@Body() body: UpdateEmployeeDto, @Param('employeeId') employeeId: string) {
    const employee = await this.appService.updateEmployee(employeeId, body);
    return successResponse(employee);
  }

  @Get('/payroll/employee/request-activation/:id')
  @ApiParam({
    type: String,
    name: 'id',
    description: 'A valid employee ID',
  })
  async requestActivation(@Param('id') employeeId: string) {
    const id = await this.appService.requestActivation(employeeId);
    return successResponse(
      { otpId: id.id, otp: id.otp },
      {
        message: 'Activation code sent to employee phone',
      },
    );
  }

  @Post('/payroll/employee/activate')
  @ApiBody({
    type: ActivateEmployeeDto,
    description: 'Activates an employee account',
  })
  async activate(@Body() body: ActivateEmployeeDto) {
    const employee = await this.appService.activateEmployee(body);
    return successResponse(employee);
  }

  @Get('/payroll/employees')
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'pageNumber', required: false, type: Number })
  @ApiQuery({
    name: 'order',
    required: false,
    enum: Object.values(FilterQueryOrder),
  })
  @ApiQuery({ name: 'filterJsonUrlEncoded', required: false, type: String })
  async getPayrollEmployees(
    @Query() query: PaginationQueryDto,
    @ExternalPayrollAppAuth() payrollApiKey: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const employees = await this.appService.getEmployees(
      payrollApiKey,
      queryInput,
    );
    return successResponse(employees);
  }

  @Post('/payroll/employee/status')
  @ApiBody({
    type: ChangeEmployeeStatusDto,
    description: 'Changes an employee status',
  })
  async changeStatus(
    @Body() body: ChangeEmployeeStatusDto,
    @ExternalPayrollAppAuth() payrollApiKey: string,
  ) {
    const employee = await this.appService.updateEmployeeStatus(
      body,
      payrollApiKey,
    );
    return successResponse(employee);
  }

  @Get('/payroll/employee/:id')
  @ApiParam({
    type: String,
    name: 'id',
    description: 'A valid employee ID',
  })
  async getPayrollEmployee(@Param('id') employeeId: string) {
    const employee = await this.appService.getEmployeeById(employeeId);
    return successResponse(employee);
  }

  @Get('/payroll/employee/wallet/:walletId')
  @ApiOperation({
    description: 'Fetches the wallet information for an employee',
  })
  @ApiParam({
    type: String,
    name: 'walletId',
    description: 'A valid employee wallet ID',
  })
  async getWalletInformation(@Param('walletId') walletId: string) {
    const wallet = await this.walletService.getWalletInformation(walletId);
    return successResponse(wallet);
  }

  @Get('/payroll/employee/wallet/freeze/:id')
  @ApiParam({
    type: String,
    name: 'id',
    description: 'A valid employee ID',
  })
  async freezeWallet(@Param('id') employeeId: string) {
    const wallet = await this.walletService.freezeWallet(employeeId);
    return successResponse(wallet, { message: 'Wallet freezed' });
  }

  @Get('/payroll/employee/wallet/unfreeze/:id')
  @ApiParam({
    type: String,
    name: 'id',
    description: 'A valid employee ID',
  })
  async unFreezeWallet(@Param('id') employeeId: string) {
    const wallet = await this.walletService.unFreezeWallet(employeeId);
    return successResponse(wallet, { message: 'Wallet released' });
  }

  @Post('/payroll/employee/wallet/tansfer/:id')
  @ApiParam({
    type: String,
    name: 'id',
    description: 'A valid employee ID',
  })
  @ApiBody({
    type: EmployeeTransferFromWalletDto,
    description: 'Transfer from employee wallet to bank account',
  })
  async employeeWalletToBank(
    @Param('id') employeeId: string,
    @Body() body: EmployeeTransferFromWalletDto,
  ) {
    const transfer = await this.walletService.employeeWalletToBank(
      employeeId,
      body,
    );
    return successResponse(transfer, {
      message: 'Employee Wallet to bank transfer initiated',
    });
  }

  @Post('/payroll/employer/wallet/tansfer/:employerId')
  @ApiParam({
    type: String,
    name: 'employerId',
    description: 'A valid employer ID',
  })
  @ApiBody({
    type: TransferToEmployeeWalletDto,
    description: 'Transfer from employer wallet to employee wallet',
  })
  async employerWalletTransferToEmployee(
    @Param('employerId') employerId: string,
    @Body() body: TransferToEmployeeWalletDto,
  ) {
    const transfer = await this.walletService.transferToWallet(
      employerId,
      body,
    );
    return successResponse(transfer, {
      message: 'Wallet to wallet transfer initiated',
    });
  }

  @Post('/payroll/employer/wallet/tansfer')
  @ApiBody({
    type: DebitEmployerWalletDto,
    description: 'Transfer from employer wallet to bank account',
  })
  async employerWalletTransfer(@Body() body: DebitEmployerWalletDto) {
    const transfer = await this.walletService.debitEmployerWallet(body);
    return successResponse(transfer, {
      message: 'Wallet to bank transfer initiated',
    });
  }

  @Post('/payroll/employer/bank/tansfer/:employerId')
  @ApiParam({
    type: String,
    name: 'employerId',
    description: 'A valid employer ID',
  })
  @ApiBody({
    type: TransferFromWalletDto,
    description: 'Transfer from employer wallet to bank account',
  })
  async employerWalletToBank(
    @Param('employerId') employerId: string,
    @Body() body: TransferFromWalletDto,
  ) {
    const transfer = await this.walletService.employerWalletToBank(
      employerId,
      body,
    );
    return successResponse(transfer, {
      message: 'Employer Wallet to bank transfer initiated',
    });
  }

  @Get('/payroll/employee/transactions/:id')
  @ApiParam({
    type: String,
    name: 'id',
    description: 'A valid employee ID',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortField', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, type: String })
  @ApiQuery({ name: 'filter', required: false, type: String })
  async walletTransactions(
    @Query('page') page = 1,
    @Query('limit') limit = 50,
    @Query('sortField') sortField: string,
    @Query('sortOrder') sortOrder: 'ASC' | 'DESC',
    @Query('filter') filter: string,
    @Param('id') employeeId: string,
  ) {
    const transactions = await this.walletService.transactions(employeeId, {
      page,
      limit,
      sortField,
      sortOrder,
      filter,
    });
    return successResponse(transactions);
  }

  @Get('/payroll/employer/transactions/:id')
  @ApiParam({
    type: String,
    name: 'id',
    description: 'A valid employer ID',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortField', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, type: String })
  @ApiQuery({ name: 'filter', required: false, type: String })
  async employerWalletTransactions(
    @Query('page') page = 1,
    @Query('limit') limit = 50,
    @Query('sortField') sortField: string,
    @Query('sortOrder') sortOrder: 'ASC' | 'DESC',
    @Query('filter') filter: string,
    @Param('id') employerId: string,
  ) {
    const transactions = await this.walletService.employerTransactions(
      employerId,
      {
        page,
        limit,
        sortField,
        sortOrder,
        filter,
      },
    );
    return successResponse(transactions);
  }

  @Get('/payroll/employer/wallet/:walletId')
  @ApiOperation({
    description:
      'Fetches the wallet information for an employer. Including the balance',
  })
  @ApiParam({
    type: String,
    name: 'walletId',
    description: 'A valid employer wallet ID',
  })
  async getWalletInformation2(@Param('walletId') walletId: string) {
    const wallet = await this.walletService.getWalletInformation2(walletId);
    return successResponse(wallet);
  }

  @Get('/virtual-balance/aggregate')
  async sumVirtualWalletBalances(
    @Query() query: EmployeeAppAggregateWalletBalanceQueryDto,
  ) {
    const resp = await this.walletService.sumWalletBalances(query);

    return resp;
  }

  @Post('/employer/virtual-account-number')
  @ApiBody({
    type: EmployeeAppVirtualPaymentRequestDto,
  })
  @ApiOperation({
    summary:
      'An endpoint to request for a dynamic account number for an employer',
  })
  async generatePaymentRequestForEmployer(
    @Body() body: EmployeeAppVirtualPaymentRequestDto,
  ) {
    const response = await this.appService.generatePaymentRequest(body);
    return successResponse(response);
  }

  @Get('/virtual-account/inflow/requery/:sessionRef')
  async getVirtualAccountSessionInflow(
    @Param('sessionRef') sessionRef: string,
  ) {
    const resp = await this.appService.reQueryPaymentBySessionRef(sessionRef);

    return resp;
  }
}
