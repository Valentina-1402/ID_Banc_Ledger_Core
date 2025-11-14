import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseFilters,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBasicAuth, ApiTags } from '@nestjs/swagger';
import FormProgressModel from '../../core/database/models/form-progress.model';
import { BaseAppExceptionsFilter } from '../../core/exceptions';
import { RequestWithOrganizationUser } from '../../core/types/models/auth.representation';
import { CreateFormProgressDto, GetFormProgressQuery } from './dto';
import { FormProgressService } from './form-progress.service';
import { RequestWithUser } from 'src/core/types/models/user.representation';

@Controller('form-progress')
@ApiBearerAuth()
@ApiBasicAuth()
@ApiTags('form-progress')
@UseFilters(BaseAppExceptionsFilter)
export class FormProgressController {
  constructor(private readonly formProgressService: FormProgressService) {}

  @Post()
  async createFormProgress(
    @Body() createFormProgressDto: CreateFormProgressDto,
    @Req() req: RequestWithUser,
  ): Promise<FormProgressModel> {
    const formProgress = await this.formProgressService.createFormProgress({
      ...createFormProgressDto,
      userId: req.user.userId,
      organizationId: createFormProgressDto.organizationId,
    });
    return formProgress;
  }

  @Get()
  async getFormData(
    @Query() getFormQuery: GetFormProgressQuery,
    @Req() req: RequestWithUser,
  ): Promise<FormProgressModel | null> {
    const formProgress = await this.formProgressService.getFormProgress({
      ...getFormQuery,
      userId: req.user.userId,
    });
    return formProgress;
  }
}
