import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Delete,
  UseFilters,
} from '@nestjs/common';
import { AppsService } from './apps.service';
import { successResponse } from 'src/core/http/responses/common.response';
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiBody,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  CreateAppDto,
  CreateAppResponse,
  UpdateAppDto,
  UpdateAppResponse,
} from './apps.dto';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';

@ApiBearerAuth()
@ApiBasicAuth()
@ApiTags('apps')
@UseFilters(BaseAppExceptionsFilter)
@Controller('apps')
export class AppsController {
  constructor(private readonly appsService: AppsService) {}

  @Get()
  async listApps() {
    const apps = await this.appsService.listApps();
    return successResponse({
      apps,
    });
  }

  @Get(':appId')
  async getAppById(@Param('appId') appId: string) {
    const app = await this.appsService.getAppById(appId);
    return successResponse({
      app,
    });
  }

  @Get('/by-label/:appLabel')
  async getAppByLabel(@Param('appLabel') appLabel: string) {
    const app = await this.appsService.getAppByLabel(appLabel);
    return successResponse({
      app,
    });
  }

  @Post('create')
  @ApiBody({
    type: CreateAppDto,
    description: 'Create a new app',
  })
  @ApiResponse({
    type: CreateAppResponse,
  })
  async createApp(@Body() body: CreateAppDto) {
    const app = await this.appsService.createApp(body);

    return successResponse(app);
  }

  @Patch('update')
  @ApiBody({
    type: UpdateAppDto,
    description: 'Update existing app',
  })
  @ApiResponse({
    type: UpdateAppResponse,
  })
  async updateApp(@Body() body: UpdateAppDto) {
    const app = await this.appsService.updateApp(body);

    return successResponse(app);
  }

  @Delete('delete-app/:appId')
  async deleteApp(@Param('appId') appId: string) {
    await this.appsService.deleteApp({
      appId,
    });

    return successResponse({
      message: 'App Deleted!!!',
    });
  }
}
