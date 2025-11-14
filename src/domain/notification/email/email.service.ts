import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import { AppException } from '../../../core/exceptions';
import { MAIL_TEMPLATES } from './constants';

@Injectable()
export class EmailService {
  constructor(private mailerService: MailerService) {}

  async sendUserConfirmationMail(params: { emailAddress: string }) {
    const token = new Date().getTime(); // TODO: GENERATE TOKEN HERE
    const url = `https://cafeonehq.com/auth/confirm?token=${token}`;

    await this.sendTemplatedMail({
      to: params.emailAddress,
      subject: 'Welcome to Cafeonehq Wallet! Confirm your Email',
      templateName: 'signup_confirmation',
      templateParams: {
        // ✏️ filling curly brackets with content
        url,
      },
    });
  }

  async sendTemplatedMail(params: {
    to: string[] | string;
    subject: string;
    templateName: string;
    templateParams: any;
  }): Promise<void> {
    try {
      const givenName = params.templateName.toLowerCase();

      if (!MAIL_TEMPLATES.includes(givenName)) {
        throw new AppException(`Unknown email ${params.templateName} template`);
      }

      await this.mailerService.sendMail({
        to: params.to,
        subject: params.subject,
        template: `${__dirname}/templates/${givenName}`, // `.hbs` extension is appended automatically
        context: params.templateParams,
      });
    } catch (error) {
      console.log('Error sending email', error);
    }
  }

  async sendMail(params: {
    to: string[];
    subject: string;
    html: string;
  }): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to: params.to,
        subject: params.subject,
        html: params.html,
      });
    } catch (error) {
      console.log('Error sending email', error);
    }
  }

  async sendOrganizationInvite(params: OrganizationInviteParams) {
    await this.sendTemplatedMail({
      to: params.email,
      subject: `You have been invited to join ${params.organizationName} on Schoolable. This invite expires in 7 days`,
      templateName: 'org_invite',
      templateParams: {
        // ✏️ filling curly brackets with content
        url: `${params.url}/${params.token}`,
        organizationName: params.organizationName,
      },
    });
  }

  async sendRevstackOrganizationInvite(params: OrganizationInviteParams) {
    await this.sendTemplatedMail({
      to: [params.email],
      subject: `Invitation to join Revstack`,
      templateName: 'revstack_org_invite',
      templateParams: {
        url: `${params.url}?inviteToken=${params.token}`,
        organizationName: params.organizationName,
      },
    });
  }

  async sendRevstackLocationOrganizationInviteToLocation(params: {
    organizationName: string;
    locationName: string;
    url: string;
    email: string;
  }) {
    await this.sendTemplatedMail({
      to: [params.email],
      subject: `Addition to ${params.locationName} on Revstack.`,
      templateName: 'revstack_location_invite',
      templateParams: {
        locationName: params.locationName,
        organizationName: params.organizationName,
        url: params.url,
      },
    });
  }

  async sendHtmlOrganizationInvite(params: OrganizationInviteParams) {
    const html = `<p>Hello, </p>
    <p>You have been invited to join ${params.organizationName} on Cafeone</p>
    <p>
        Click the link to accept ${params.url}/${params.token}
    </p>
    
    <p>If you did not request this email you can safely ignore it.</p>
    `;
    await this.sendMail({
      to: [params.email],
      subject: `You have been invited to join ${params.organizationName} on CafeOne. This invite expires in 7 days`,
      html,
    });
  }
}

interface OrganizationInviteParams {
  email: string;
  token: string;
  organizationName: string;
  url: string;
}
