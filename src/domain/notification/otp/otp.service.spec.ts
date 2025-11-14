import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import OtpModel from '../../../core/database/models/otp.model';
import { DatabaseModule } from '../../../core/database/database.module';
import { IntegrationTestService } from '../../../core/testing/integration-test.service';
import { OtpService } from './otp.service';
import { APP_REPOSITORIES } from '../../../core/constants';
import { EmailService } from '../email/email.service';
import { NotificationModule } from '../notification.module';
import { mock } from 'jest-mock-extended';
import { MailerService } from '@nestjs-modules/mailer';
import { ConfigModule } from '@nestjs/config';

describe('OtpService', () => {
  let service: OtpService;
  let app: INestApplication;
  const mailerServiceMock = mock<MailerService>();
  const emailServiceMock = mock<EmailService>();
  const integrationTestService = new IntegrationTestService();

  beforeAll(async () => {
    await integrationTestService.initialize();

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        DatabaseModule,
        NotificationModule,
        ConfigModule.forRoot({ isGlobal: true }),
      ],
      providers: [
        OtpService,
        {
          provide: APP_REPOSITORIES.OTP,
          useClass: OtpModel,
        },
        {
          provide: EmailService,
          useValue: emailServiceMock,
        },
        {
          provide: MailerService,
          useValue: mailerServiceMock,
        },
      ],
    }).compile();

    app = module.createNestApplication();
    service = app.get<OtpService>(OtpService);
  });

  afterAll(async () => {
    await integrationTestService.cleanUpTestService();
    app.close();
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    await integrationTestService.cleanAllTables();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generateOtp', () => {
    it('should generate otp code', async () => {
      // jest.spyOn(mailerServiceMock, "sendMail").mockResolvedValue({});
      // jest.spyOn(emailServiceMock, "sendTemplatedMail").mockResolvedValue();

      const otp = await service.generateOtp();

      const generatedOtp = await OtpModel.findOne({
        where: {
          id: otp?.id,
        },
      });

      expect(generatedOtp).toBeDefined();
      expect(generatedOtp?.otpCode).toEqual(generatedOtp?.dataValues.otpCode);
    });
  });

  describe('verifyOtp', () => {
    it('should fail when otp record is not found', async () => {
      let errorMsg = '';
      try {
        await service.verifyOtp({
          id: 'f6eec8ad-7bde-47e3-948e-82b4569ee7f9',
          otpCode: '2948543',
        });
      } catch (e) {
        errorMsg = e.validationErrors[0].description;
      }

      expect(errorMsg).toEqual('Otp record not found');
    });

    it('should fail when otp code is invalid', async () => {
      const otp = await service.generateOtp();

      let errorMsg = '';
      try {
        await service.verifyOtp({ id: otp.id, otpCode: '2948543' });
      } catch (e) {
        errorMsg = e.validationErrors[0].description;
      }

      expect(errorMsg).toEqual('Invalid OTP code!');
    });

    it('should verify otp generated', async () => {
      const otp = await service.generateOtp();

      const { verified } = await service.verifyOtp({
        id: otp.id,
        otpCode: otp.otp,
      });

      expect(otp).toBeDefined();
      expect(verified).toEqual(true);
    });
  });
});
