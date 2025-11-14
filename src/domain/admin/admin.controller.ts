import { Controller, UseGuards, Patch, Get, Body } from '@nestjs/common';
import { SuperAdminGuard } from '../../core/guards/super-admin.guard';
import {
  UpdateUserToAdminDTO,
  UserResponse,
} from '../../core/http/responses/models/auth.response';
import {
  successResponse,
  StandardResponseDto,
} from '../../core/http/responses/common.response';
import { ApiBody, ApiResponse, ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@ApiBearerAuth()
@Controller('admin/')
@UseGuards(SuperAdminGuard)
@ApiTags('admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    @InjectQueue('ledger-queue') private readonly ledgerQueue: Queue,
  ) {}
  @Patch('update')
  @ApiResponse({
    description: 'update user to admin response',
    type: UserResponse,
  })
  @ApiBody({
    description: 'update user to admin request body',
    type: UpdateUserToAdminDTO,
  })
  async updateAUserToAdmin(
    @Body() params: UpdateUserToAdminDTO,
  ): Promise<StandardResponseDto<UserResponse>> {
    const user = await this.adminService.updateUserToAdmin(params);
    return successResponse(user);
  }

  @Get('/ledger/health-check')
  async ledgerHealthCheck(): Promise<
    StandardResponseDto<{
      status: string;
    }>
  > {
    await this.ledgerQueue.add('ledger-health-check', {});
    return successResponse({
      status: 'processing',
    });
  }
}
