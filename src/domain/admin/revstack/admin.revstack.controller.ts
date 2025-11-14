import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  Body,
  Controller,
  Post,
  UseFilters,
} from '@nestjs/common';
import { successResponse } from 'src/core/http/responses/common.response';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { AdminRevstackService } from './admin.revstack.service';
import { UpdateRevstackUserEmailDto } from './dto';

@Controller('admin/revstack')
@ApiTags('Admin Revstack')
@ApiBearerAuth()
@ApiBasicAuth()
@UseFilters(BaseAppExceptionsFilter)
export class AdminRevstackController {
  constructor(private readonly revstackAdminService: AdminRevstackService) {}

  @Post('/update-user-email')
  @ApiBody({
    type: UpdateRevstackUserEmailDto,
  })
  @ApiOperation({ summary: 'Update user email in Revstack' })
  async updateUserEmail(
    @Body() updateRevstackUserEmailDto: UpdateRevstackUserEmailDto,
  ) {
    const response = await this.revstackAdminService.updateRevstackUserEmail(
      updateRevstackUserEmailDto,
    );
    return successResponse(response);
  }
}
