import {
  BadRequestException,
  Body,
  Controller,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UtilityService } from './utility.service';
import { Response } from 'express';
import {
  ApiConsumes,
  ApiBody,
  ApiResponse,
  ApiOperation,
} from '@nestjs/swagger';
import {
  CardFileUploadDto,
  FileUploadDto,
  PosFileUploadDto,
  UploadStringHtmlPayload,
} from './dto';
import * as fs from 'fs';
import { cwd } from 'process';
import { promises } from 'fs';
import puppeteer, { PaperFormat } from 'puppeteer';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import { StandardResponseDto } from 'src/core/http/responses/common.response';

@Controller('utility')
export class UtilityController {
  constructor(
    private readonly utilityService: UtilityService,
    private readonly supabaseFileUploadService: SupabaseFileUploadService,
  ) {}

  @Post('json-to-csv')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'JSON file',
    type: FileUploadDto,
  })
  @ApiResponse({ status: 200, description: 'CSV file generated successfully' })
  async convertJsonToCsv(
    @UploadedFile() file: Express.Multer.File,
    @Res() res: Response,
  ): Promise<void> {
    try {
      const csv = await this.utilityService.convertJsonToCsv(file);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="output.csv"');
      res.send(csv);
    } catch (error) {
      console.log('error', error);
      throw new BadRequestException(error.message);
    }
  }

  @Post('upload/html/raw')
  @ApiOperation({ summary: 'Convert html to PDF' })
  @ApiBody({
    description: 'Generic html to pdf upload body',
    type: UploadStringHtmlPayload,
  })
  async rawHtmlToPdf(@Body() body: UploadStringHtmlPayload): Promise<
    StandardResponseDto<{
      url: string;
    }>
  > {
    const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
    const page = await browser.newPage();
    const filePath = `${cwd()}/webPage.html`;

    fs.writeFileSync(filePath, body.htmlString);

    const html = fs.readFileSync(filePath, 'utf-8');

    await this.deleteFile(filePath);

    await page.setContent(html, { waitUntil: 'networkidle2' });
    await page.emulateMediaType('screen');

    const pdfPath = `${cwd()}/webPage.pdf`;

    console.log(pdfPath);

    const format = <PaperFormat | undefined>body.format;

    await page.pdf({
      format: format ?? 'A4',
      margin: {
        bottom: body.bottom ?? '100px',
        left: body.left ?? '50px',
        right: body.right ?? '50px',
        top: body.top ?? '100px',
      },
      path: pdfPath,
      printBackground: true,
    });

    await browser.close();

    const PDF_STORAGE_PATH = 'pdf-files';
    const SCHOOLABLE_PDF_SUPABASE_BUCKET = 'pdf-bucket';

    const { url } = await this.supabaseFileUploadService.uploadFile({
      bucketName: SCHOOLABLE_PDF_SUPABASE_BUCKET,
      contentType: 'application/pdf',
      fileExtension: 'pdf',
      filePath,
      storagePath: PDF_STORAGE_PATH,
    });

    await this.deleteFile(pdfPath);

    return {
      data: {
        url,
      },
      message: 'OK!',
      statusCode: 200,
    };
  }

  @Post('upload-blank-cards')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 200, description: 'Cards uploaded successfully' })
  async uploadBlankCards(
    @UploadedFile() file: Express.Multer.File,
    @Body() data: CardFileUploadDto,
  ): Promise<void> {
    try {
      await this.utilityService.uploadBlankCards(file, data);
    } catch (error) {
      console.log('error', error);
      throw new BadRequestException(error.message);
    }
  }

  @Post('upload-pos-terminals')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 200, description: 'Terminals uploaded successfully' })
  async uploadPosTerminals(
    @UploadedFile() file: Express.Multer.File,
    @Body() data: PosFileUploadDto,
  ): Promise<void> {
    try {
      await this.utilityService.uploadPosTerminals(file, data);
    } catch (error) {
      console.log('error', error);
      throw new BadRequestException(error.message);
    }
  }

  private async deleteFile(path: string): Promise<void> {
    await promises.unlink(path);
  }
}
