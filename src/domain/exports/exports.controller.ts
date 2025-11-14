import {
  Body,
  Controller,
  Post,
  UseFilters,
  UseInterceptors,
} from '@nestjs/common';
import { LittleExportService } from './services/little-export.service';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ExportDateRangeDto } from './dto/index.dto';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { SentryInterceptor } from 'src/sentry.interceptor';

@Controller('data-export')
@ApiTags('Data Export')
@UseInterceptors(SentryInterceptor)
@UseFilters(BaseAppExceptionsFilter)
export class DataExportController {
  constructor(private readonly littleExportService: LittleExportService) {}

  @Post('/little/zero-balance/students')
  @ApiBody({
    type: ExportDateRangeDto,
  })
  @ApiOperation({
    summary: 'A way to export students with zero balance',
  })
  async zeroBalanceStudents(@Body() body: ExportDateRangeDto) {
    const response = await this.littleExportService.zeroBalanceStudents(body);
    return response;
  }
}
