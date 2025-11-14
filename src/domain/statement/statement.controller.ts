import { Controller, Get, Param, Query, UseFilters } from '@nestjs/common';
import { StatementService } from './statement.service';
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { successResponse } from 'src/core/http/responses/common.response';
import { QueryStatementWithRangeDto } from './dto/statement.dto';

@Controller('statement')
@ApiBearerAuth()
@ApiBasicAuth()
@UseFilters(BaseAppExceptionsFilter)
@ApiTags('Statement')
export class StatementController {
  constructor(private readonly statementService: StatementService) {}

  @Get('/little/generate/:accountNumber')
  @ApiParam({
    type: String,
    name: 'accountNumber',
  })
  async generateStatement(@Param('accountNumber') accountNumber: string) {
    const statement =
      await this.statementService.generateSingleStatementFromLittleTempWallet(
        accountNumber,
      );
    return successResponse(statement);
  }

  @Get('/v2/generate/:accountNumber')
  @ApiParam({
    type: String,
    name: 'accountNumber',
  })
  @ApiQuery({
    type: String,
    name: 'startDate',
    required: true,
  })
  @ApiQuery({
    type: String,
    name: 'endDate',
    required: true,
  })
  async generateV2StatementWithRange(
    @Query() query: QueryStatementWithRangeDto,
    @Param('accountNumber') accountNumber: string,
  ) {
    const response = await this.statementService.generateV2Statement(
      accountNumber,
      query,
    );
    return successResponse(response);
  }

  @Get('/only/v2/generate/:accountNumber')
  @ApiParam({
    type: String,
    name: 'accountNumber',
  })
  @ApiQuery({
    type: String,
    name: 'startDate',
    required: true,
  })
  @ApiQuery({
    type: String,
    name: 'endDate',
    required: true,
  })
  async generateOnlyV2StatementWithRange(
    @Query() query: QueryStatementWithRangeDto,
    @Param('accountNumber') accountNumber: string,
  ) {
    const response = await this.statementService.generateOnlyV2Statement(
      accountNumber,
      query,
    );
    return successResponse(response);
  }

  @Get('/v3/generate/:accountNumber')
  @ApiParam({
    type: String,
    name: 'accountNumber',
  })
  @ApiQuery({
    type: String,
    name: 'startDate',
    required: true,
  })
  @ApiQuery({
    type: String,
    name: 'endDate',
    required: true,
  })
  async generateV3StatementWithRange(
    @Query() query: QueryStatementWithRangeDto,
    @Param('accountNumber') accountNumber: string,
  ) {
    const response = await this.statementService.generateV3Statement(
      accountNumber,
      query,
      {
        title: 'ACCOUNT STATEMENT',
        imagePath: 'little-app-logo.png',
      },
    );
    return successResponse(response);
  }

  @Get('/schoolablepay/generate/:accountNumber')
  @ApiParam({
    type: String,
    name: 'accountNumber',
  })
  @ApiQuery({
    type: String,
    name: 'startDate',
    required: true,
  })
  @ApiQuery({
    type: String,
    name: 'endDate',
    required: true,
  })
  async generateSchoolablePayStatementWithRange(
    @Query() query: QueryStatementWithRangeDto,
    @Param('accountNumber') accountNumber: string,
  ) {
    const response = await this.statementService.generateSchoolablePayStatement(
      accountNumber,
      query,
    );
    return successResponse(response);
  }

  // @Get('/v3/transactions/migrate')
  // async updateTransactionCreatedAtV3() {
  //   const response = await this.statementService.updateTransactionCreatedAtV3();
  //   return successResponse(response);
  // }

  // @Get('/generate-little-monthly-statement')
  // async generateLittleMonthlyPaymentAndSendToParents() {
  //   const response =
  //     await this.statementService.generateLittleMonthlyPaymentAndSendToParents();
  //   return successResponse(response);
  // }
}
