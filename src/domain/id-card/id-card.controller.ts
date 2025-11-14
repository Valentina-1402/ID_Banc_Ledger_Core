import { Body, Controller, Post, UseFilters } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IdCardService } from './id-card.service';
import { successResponse } from 'src/core/http/responses/common.response';
import { CreateIdCardDto } from './dto/index.dto';
import puppeteer, { PaperFormat } from 'puppeteer';
import fs from 'fs-extra';
import { cwd } from 'process';
import { UploadStringHtmlPayload } from '../utility/dto';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';

@Controller('id-card')
@ApiTags('ID Card')
@UseFilters(BaseAppExceptionsFilter)
export class IdCardController {
  constructor(private readonly idService: IdCardService, private readonly supabaseUploadService: SupabaseFileUploadService) {}

  @Post('/generate/id-card')
  @ApiOperation({
    summary: 'An endpoint to generate an ID Card',
  })
  @ApiBody({
    type: CreateIdCardDto,
  })
  async generateIdCard(@Body() body: CreateIdCardDto) {
    const response = await this.idService.generateIDcard(body);
    return successResponse(response);
  }

  @Post("upload/html/raw")
  @ApiOperation({ summary: "Convert html to PDF" })
  // @apiSuccessResponse(UploadImagesRestResponse)
  @ApiBody({
    description: "Generic html to pdf upload body",
    type: UploadStringHtmlPayload,
  })
  async rawHtmlToPdf(@Body() body: UploadStringHtmlPayload) {
    const browser = await puppeteer.launch({ 
      executablePath: '/usr/src/app/chrome-headless/chrome-headless-shell',
      args: ["--no-sandbox"]
     });
    const page = await browser.newPage();
    const filePath = `${cwd()}/webPage.html`;

    fs.writeFileSync(filePath, body.htmlString);

    const html = fs.readFileSync(filePath, "utf-8");

    await fs.unlink(filePath);

    await page.setContent(html, { waitUntil: "networkidle2" });
    await page.emulateMediaType("screen");

    const pdfPath = `${cwd()}/webPage.pdf`;

    console.log(pdfPath);

    const format = <PaperFormat | undefined>body.format;

    await page.pdf({
      format: format ?? "A4",
      margin: {
        bottom: body.bottom ?? "100px",
        left: body.left ?? "50px",
        right: body.right ?? "50px",
        top: body.top ?? "100px",
      },
      path: pdfPath,
      printBackground: true,
    });

    // await page.pdf({
    //   format: "A4",
    //   margin: {
    //     bottom: "100px",
    //     left: "50px",
    //     right: "50px",
    //     top: "100px",
    //   },
    //   path: pdfPath,
    //   printBackground: true,
    // });

    await browser.close();

    // const { url } = await this.supabaseService.upload({
    //   bucketName: SCHOOLABLE_PDF_SUPABASE_BUCKET,
    //   contentType: "application/pdf",
    //   fileExtension: "pdf",
    //   filePath: pdfPath,
    //   storagePath: PDF_STORAGE_PATH,
    // });
    try {
      const { url } = await this.idService.uploadToSupabase(pdfPath);

      await fs.unlink(pdfPath);

      return {
        data: {
          url,
        },
        message: "OK!",
        statusCode: 200,
      };
    } catch (error) {
      console.log(error);
      return {
        data: null,
        error: error.message,
        message: "Error uploading file to supabase",
        statusCode: 500,
      };
    }
  }
}
