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
  ApiBasicAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import {
 createIbsUserDTO, createIbsUserResponseDTO
} from '../dto/ibs-user.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { IbsUserService } from './user.service';
import {IbsAuthService} from '../auth/auth.service'
import { StandardResponseDto, successResponse } from 'src/core/http/responses/common.response';
import { diskStorage } from 'multer';
import { CustomUploadFileTypeValidator } from 'src/domain/kyc-service/common/validator';
import { VALID_IMAGE_UPLOADS_MIME_TYPES } from 'src/core/constants';
import { FilterQueryOrder } from 'src/core/types/types';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';

@Controller('app/employee/ibs')
@UseFilters(BaseAppExceptionsFilter)
@ApiTags('app/employee/ibs')
@ApiSecurity({
  'x-api-key': [],
})
export class IbsUserController {
  constructor(
    private readonly ibsUserService: IbsUserService,
  ) {}


}
