import {
  MailerModule,
  MailerService,
  MAILER_OPTIONS,
} from '@nestjs-modules/mailer';
import { Test, TestingModule } from '@nestjs/testing';
import { EmailService } from './email.service';
import { mock } from 'jest-mock-extended';

describe('EmailService', () => {
  let service: EmailService;
  const mailerServiceMock = mock<MailerService>();

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: MailerService,
          useValue: mailerServiceMock,
        },
        EmailService,
      ],
    }).compile();

    service = module.get<EmailService>(EmailService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
