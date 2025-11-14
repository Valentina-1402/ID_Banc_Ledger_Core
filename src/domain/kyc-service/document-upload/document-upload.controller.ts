import {
  Controller,
  Get,
  Post,
  UseInterceptors,
  UploadedFile,
  ParseFilePipeBuilder,
  HttpStatus,
  Param,
  Res,
  UseGuards,
  UseFilters,
  Req,
} from '@nestjs/common';
import { DocumentUploadService } from './document-upload.service';
import { DocumentUploadDto } from './dto/create-document-upload.dto';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { KycApiKeyAuthGuard } from '../../../core/guards/kyc-apikey-auth.guard';
import { CustomUploadFileTypeValidator } from '../common/validator';
import { Public } from '../../../core/http/decorators/kyc-is-public.decorators';
import { HttpExceptionFilter } from '../common/filters/http-error.filter';
import { ResponseInterceptor } from '../common/filters/response.filter';
import { Request } from 'express';
import { KYC_VALID_DOC_UPLOAD_MIME_TYPES } from 'src/core/constants';
import { diskStorage } from 'multer';

@ApiBearerAuth()
@ApiTags('KYC document-upload')
@Controller('document-upload')
@UseGuards(KycApiKeyAuthGuard)
@UseFilters(new HttpExceptionFilter())
@UseInterceptors(new ResponseInterceptor())
export class DocumentUploadController {
  constructor(private readonly documentUploadService: DocumentUploadService) {}

  @Post()
  @ApiCreatedResponse({
    type: String,
    description: 'Uploaded document url',
  })
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ description: 'Upload document and return the url.' })
  @ApiBody({ type: DocumentUploadDto })
  @UseInterceptors(
    FileInterceptor('file', {
      preservePath: true,
      storage: diskStorage({ destination: './uploads' }),
    }),
  )
  async uploadFile(
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addValidator(
          new CustomUploadFileTypeValidator({
            fileType: KYC_VALID_DOC_UPLOAD_MIME_TYPES,
          }),
        )
        .build({
          errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        }),
    )
    file: Express.Multer.File,
  ) {
    const uploadedFileUrl = await this.documentUploadService.uploadFile({
      file,
    });
    return uploadedFileUrl;
  }

  // @Public()
  // @ApiOperation({
  //   description:
  //     'Download document with the url path gotten from document-upload post request above.',
  // })
  // @ApiResponse({
  //   schema: {
  //     type: 'string',
  //     format: 'binary',
  //   },
  //   status: HttpStatus.OK,
  // })
  // @Get(':fileName')
  // async downloadDocument(
  //   @Param('fileName') fileName: string,
  //   @Res() response: any,
  // ) {
  //   const file = await this.documentUploadService.downloadDocument(fileName);
  //   const fileExtension = fileName.split('.').pop();
  //   const contentType = `image/${fileExtension}`;

  //   response.set({
  //     'Content-Type': contentType,
  //     'Content-Disposition': 'inline',
  //   });
  //   response.send(file);
  // }
}
