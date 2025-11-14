import { ConfigService } from '@nestjs/config';
import { APP_REPOSITORIES, SVIX_INSTANCE_DI_TOKEN } from '../../core/constants';
import OtpModel from '../../core/database/models/otp.model';
import { EmailService } from './email/email.service';
import { OtpService } from './otp/otp.service';
import { SmsService } from './sms/sms.service';
import * as dotenv from 'dotenv';
import { Svix } from 'svix';
import { SvixIntegrationEventBusService } from './event/svix/svix-integration-event-bus.service';
import { ChatService } from './chat/chat.service';

dotenv.config({});

export const notificationProviders = [
  {
    provide: APP_REPOSITORIES.OTP,
    useValue: OtpModel,
  },
  EmailService,
  SmsService,
  OtpService,
  ConfigService,
  ChatService,
  {
    provide: SVIX_INSTANCE_DI_TOKEN,
    useValue: new Svix(process.env.SVIX_AUTH_TOKEN as string),
  },
  SvixIntegrationEventBusService,
];
