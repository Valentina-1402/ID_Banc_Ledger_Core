import { Module } from '@nestjs/common';
import { EmailService } from './email/email.service';
import { join } from 'path';
import { ConfigService } from '@nestjs/config';
import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { notificationProviders } from './notification.providers';
import { OtpService } from './otp/otp.service';
import { SvixIntegrationEventBusService } from './event/svix/svix-integration-event-bus.service';
import { ChatService } from './chat/chat.service';
import { NotificationController } from './notification.controller';

@Module({
  providers: notificationProviders,
  exports: [
    EmailService,
    OtpService,
    SvixIntegrationEventBusService,
    ChatService,
  ], // 👈 export for DI
  imports: [
    MailerModule.forRootAsync({
      useFactory: async (config: ConfigService) => {
        return {
          transport: {
            host: config.get('MAIL_HOST'),
            port: 2465,
            secure: true,
            auth: {
              user: config.get('MAIL_USER'),
              pass: config.get('MAIL_PASSWORD'),
            },
          },
          defaults: {
            from: `"No Reply" <${config.get('MAIL_FROM')}>`,
          },
          template: {
            dir: join(__dirname, 'templates'),
            adapter: new HandlebarsAdapter(),
            options: {
              strict: true,
            },
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  controllers: [NotificationController],
})
export class NotificationModule {}
