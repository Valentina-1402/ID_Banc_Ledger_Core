/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable, Logger } from '@nestjs/common';
import puppeteer from 'puppeteer';
import fs from 'fs-extra';
import { resolve } from 'path';
import Handlebars from 'handlebars';
import { CreateIdCardDto } from './dto/index.dto';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import { APP_REPOSITORIES } from 'src/core/constants';
import { NfcCardsRepository } from 'src/core/database/repositories/nfc-cards.repo';
import { LittleAppUserRepository } from 'src/core/database/repositories/little/little-app-user.repo';
import { AppInputException } from 'src/core/exceptions';

@Injectable()
export class IdCardService {
  private bucketName = 'idcards';
  private bucketStoragePath = 'storage';
  private logger = new Logger(IdCardService.name);

  constructor(
    private readonly supabaseUploadService: SupabaseFileUploadService,
    @Inject(APP_REPOSITORIES.NFC_CARD)
    private readonly nfcCardRepository: NfcCardsRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_USER)
    private readonly littleUserRepo: LittleAppUserRepository,
  ) {}
  async generateIDcard(params: CreateIdCardDto) {
    const fileName = `id-${Date.now()}-nodejs-pdf-idcard.pdf`;

    const configLaunch = {
      executablePath: '/usr/src/app/chrome-headless/chrome-headless-shell',
      args: ['--no-sandbox', '--disabled-setupid-sandbox'],
      ignoreDefaultArgs: ['--disable-extensions'],
      // headless: true,
    };
    // const configLaunch = {
    //   ignoreDefaultArgs: ['--disable-extensions'],
    // };

    // Start the puppeteer
    const browser = await puppeteer.launch(configLaunch);

    // Open new page
    const page = await browser.newPage();
    // const waitUntil = 'networkidle2'; // networkidle0 networkidle2

    // getting the template
    const templateDir = resolve(__dirname, './', 'views', 'template-pdf.hbs');
    const file = fs.readFileSync(templateDir, 'utf-8');

    if (!params.colorCode) params.colorCode = 'rgb(232, 196, 5)';
    if (params.studentPicture) {
      if (params.studentPicture.indexOf('?download=') > 0) params.studentPicture = params.studentPicture.replace('?download=', '');
    }
    params.schoolLogo = params.schoolLogo ? params.schoolLogo.replace('?download=', '') : undefined;
    let cardPan: any = null;
    if (params.littleUserId) {
      const littleUser = await this.littleUserRepo.findOne({
        where: {
          id: params.littleUserId,
        }
      });
      if (!littleUser) throw new AppInputException('Little user not found!');
      const nfcCard = await this.nfcCardRepository.findOne({
        where: {
          userId: littleUser.userId,
          status: 'active',
          issuer: 'little',
        }
      });
      if (nfcCard) {
        cardPan = nfcCard.pan;
      }
    }

    // compiling
    const fileCompiled = Handlebars.compile(file);

    const payload: any = { ...params };

    if (cardPan !== null) payload.cardPan = cardPan;

    // getting the template in string
    const fileHTML = fileCompiled(
      { ...payload },
      {
        allowedProtoMethods: {
          trim: true,
        },
      },
    );

    page.setDefaultTimeout(10000000);
    await page.setContent(fileHTML, {
      waitUntil: 'networkidle2',
    });

    page.setDefaultNavigationTimeout(10000000);
    // await page.evaluate(() => { window.scrollBy(0, window.innerHeight); });

    // generate PDF
    await page.pdf({
      //   format: 'A4',
      width: 480,
      height: 640,
      path: fileName,
      displayHeaderFooter: false,
      preferCSSPageSize: false,
      printBackground: true,
    });

    await browser.close();

    this.logger.debug(
      `Started upload process to bucket called "${this.bucketName}"`,
    );

    try {
      const upload: any = await this.supabaseUploadService.uploadFile({
        bucketName: this.bucketName,
        contentType: 'application/pdf',
        fileExtension: 'pdf',
        filePath: fileName,
        storagePath: this.bucketStoragePath,
        option: { download: true },
      });

      await fs.unlink(fileName);
      this.logger.debug('Completed upload process to bucket');
      return {
        upload,
        link: upload.url ?? '',
      }
    } catch (error) {
      this.logger.error(error);
      await fs.unlink(fileName);
      return {
        error: error.message,
        message: 'Upload process failed or puppeteer could not load an image completely.',
      }
    }

    // if (upload.url !== null) {
    //   this.logger.debug('Completed upload process to bucket');

    //   await fs.unlink(fileName);
    //   return {
    //     link: upload.url ?? '',
    //   };
    // } else {
    //   this.logger.debug('Upload process failed.');
    //   this.logger.error(upload.error);
    //   await fs.unlink(fileName);
    //   return {
    //     link: '',
    //     error: upload.error,
    //     message: 'Upload process failed',
    //   };
    // }
  }

  async uploadToSupabase(filePath: string) {
    const upload: any = await this.supabaseUploadService.uploadFile({
      bucketName: this.bucketName,
      contentType: 'application/pdf',
      fileExtension: 'pdf',
      filePath,
      storagePath: this.bucketStoragePath,
      option: { download: true },
    });
    return upload;
  }
}
