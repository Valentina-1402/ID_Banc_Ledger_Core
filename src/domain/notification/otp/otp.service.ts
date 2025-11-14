import { Inject, Injectable, Logger } from '@nestjs/common';
import { APP_REPOSITORIES } from '../../../core/constants';
import OtpModel from '../../../core/database/models/otp.model';
import { AppException, AppInputException } from '../../../core/exceptions';
import { EmailService } from '../email/email.service';
import { SmsService } from '../sms/sms.service';

export enum OTPCHANNELS {
  EMAIL = 'email',
  PHONE = 'phone',
}

@Injectable()
export class OtpService {
  private readonly logger = new Logger(OtpService.name);

  constructor(
    @Inject(APP_REPOSITORIES.OTP)
    private readonly otpRepository: typeof OtpModel,
    private mailService: EmailService,
    private smsService: SmsService,
  ) {}

  async sendNewMailBeneficiaryOtp(params: { emailAddress: string }): Promise<{
    otp: string;
    id: string;
  }> {
    const otp = await this.generateOtp();

    await this.addOtpChannel(otp.id, OTPCHANNELS.EMAIL);

    this.mailService.sendTemplatedMail({
      to: params.emailAddress,
      subject: 'Beneficiary OTP',
      templateName: 'signup_otp',
      templateParams: {
        otp: otp.otp,
        emailAddress: params.emailAddress,
      },
    });

    return otp;
  }

  async sendNewMailDeviceOtp(params: { emailAddress: string }): Promise<{
    otp: string;
    id: string;
  }> {
    const otp = await this.generateOtp();

    await this.addOtpChannel(otp.id, OTPCHANNELS.EMAIL);

    this.mailService.sendTemplatedMail({
      to: params.emailAddress,
      subject: 'Device OTP',
      templateName: 'signup_otp',
      templateParams: {
        otp: otp.otp,
        emailAddress: params.emailAddress,
      },
    });

    return otp;
  }

  async sendMailSignupOtp(params: { emailAddress: string }): Promise<{
    otp: string;
    id: string;
  }> {
    const otp = await this.generateOtp();

    await this.addOtpChannel(otp.id, OTPCHANNELS.EMAIL);

    this.mailService.sendTemplatedMail({
      to: params.emailAddress,
      subject: 'Signup OTP',
      templateName: 'signup_otp',
      templateParams: {
        otp: otp.otp,
        emailAddress: params.emailAddress,
      },
    });

    return otp;
  }

  async sendMailForgotPasswordOtp(params: { emailAddress: string }) {
    const otp = await this.generateOtp();

    await this.addOtpChannel(otp.id, OTPCHANNELS.EMAIL);

    await this.mailService.sendTemplatedMail({
      to: params.emailAddress,
      subject: 'IDBanc - Reset Password',
      templateName: 'forgot_password_otp',
      templateParams: {
        otp: otp.otp,
        emailAddress: params.emailAddress,
      },
    });

    return otp;
  }

  async resendOtp(params: { emailAddress: string }) {
    const otp = await this.generateOtp();

    await this.addOtpChannel(otp.id, OTPCHANNELS.EMAIL);

    await this.mailService.sendTemplatedMail({
      to: params.emailAddress,
      subject: 'IDBanc - OTP Request',
      templateName: 'resend_otp',
      templateParams: {
        otp: otp.otp,
        emailAddress: params.emailAddress,
      },
    });

    return otp;
  }

  async sendPhoneOtp(params: { phoneNumber: string }): Promise<{
    otp: string;
    id: string;
  }> {
    const otp = await this.generateOtp();

    await this.addOtpChannel(otp.id, OTPCHANNELS.PHONE);

    await this.smsService.sendSms(
      params.phoneNumber,
      `OTP: ${otp.otp}`,
      'Schoolable',
    );

    return otp;
  }

  async verifyOtp(params: { id: string; otpCode: string }) {
    const otpRecord = await this.otpRepository.findOne({
      where: {
        id: params.id,
      },
    });

    if (!otpRecord) {
      throw new AppInputException('Otp record not found');
    }

    if (otpRecord.dataValues['otpCode'] !== params.otpCode) {
      throw new AppInputException('Invalid OTP code!');
    }

    const now = new Date().getTime().toString();
    if (now > otpRecord.dataValues['expiryTime']) {
      throw new AppInputException('OTP code expired!');
    }

    if (otpRecord.dataValues.isVerified) {
      throw new AppInputException('OTP already verified!');
    }

    otpRecord.isVerified = true;
    await otpRecord.save();

    return {
      verified: true,
    };
  }

  async isVerified(id: string): Promise<boolean> {
    const otpRecord = await this.otpRepository.findOne({
      where: {
        id,
      },
    });

    if (!otpRecord) {
      throw new AppInputException('Invalid OTP!');
    }

    return otpRecord.dataValues.isVerified;
  }

  async generateOtp(): Promise<{
    otp: string;
    id: string;
  }> {
    const otp = this.generateNumericOtp();
    const otpRecord = await this.otpRepository.create({
      otpCode: otp,
      expiryTime: this.generateOtpExpiry(10),
    });

    if (!otpRecord) {
      throw new AppException('Unable to generate OTP code!');
    }

    this.logger.debug(
      `OTP: ${otpRecord.dataValues.otpCode}, ID: ${otpRecord.dataValues.id}`,
    );

    return {
      otp: otpRecord.dataValues['otpCode'],
      id: otpRecord.dataValues['id'],
    };
  }

  async addOtpChannel(otpId: string, otpChannel: string) {
    const otp = await this.otpRepository.findByPk(otpId);
    if (otp) {
      otp.otpChannel = otpChannel;
      await otp.save();
    }
  }

  async getOtpChannel(otpId: string): Promise<string | undefined> {
    const otp = await this.otpRepository.findByPk(otpId);
    if (otp) {
      return otp.otpChannel;
    }
  }
  // Revstack OTP Services
  async RevstackMailSignupOtp(email: string): Promise<{
    otp: string;
    id: string;
  }> {
    const otp = await this.generateOtp();

    await this.addOtpChannel(otp.id, OTPCHANNELS.EMAIL);

    this.mailService
      .sendTemplatedMail({
        to: email,
        subject: 'Signup OTP',
        templateName: 'signup_otp',
        templateParams: {
          otp: otp.otp,
          emailAddress: email,
        },
      })
      .then(() => {
        console.log('mail sent');
      })
      .catch((e) => {
        console.error(e);
      });

    return otp;
  }

  async revstackForgotPasswordOtp(params: {
    emailAddress: string;
  }): Promise<{ otp: string; id: string }> {
    const otp = await this.generateOtp();

    await this.addOtpChannel(otp.id, OTPCHANNELS.EMAIL);

    await this.mailService.sendTemplatedMail({
      to: params.emailAddress,
      subject: 'IDBanc - Reset Password',
      templateName: 'forgot_password_otp',
      templateParams: {
        otp: otp.otp,
        emailAddress: params.emailAddress,
      },
    });
    return otp;
  }

  async revstackResendEmailOtp(params: { emailAddress: string }) {
    const otp = await this.generateOtp();

    await this.addOtpChannel(otp.id, OTPCHANNELS.EMAIL);

    await this.mailService.sendTemplatedMail({
      to: params.emailAddress,
      subject: 'IDBanc - OTP Request',
      templateName: 'resend_otp',
      templateParams: {
        otp: otp.otp,
        emailAddress: params.emailAddress,
      },
    });

    return otp;
  }

  async revstackSendPhoneOtp(params: { phoneNumber: string }): Promise<{
    otp: string;
    id: string;
  }> {
    const otp = await this.generateOtp();

    await this.addOtpChannel(otp.id, OTPCHANNELS.PHONE);

    await this.smsService.sendSms(
      params.phoneNumber,
      `OTP: ${otp.otp}`,
      'Revstack',
    );

    return otp;
  }

  async revstackCustomerPinEmailOtp(params: { emailAddress: string }) {
    const otp = await this.generateOtp();

    await this.addOtpChannel(otp.id, OTPCHANNELS.EMAIL);

    await this.mailService.sendTemplatedMail({
      to: params.emailAddress,
      subject: 'IDBanc - OTP Request',
      templateName: 'resend_otp',
      templateParams: {
        otp: otp.otp,
        emailAddress: params.emailAddress,
      },
    });

    return otp;
  }

  private generateNumericOtp(): string {
    return Math.floor(100000 + Math.random() * 90000).toString();
  }

  private generateOtpExpiry(minutes: number): string {
    return new Date(new Date().getTime() + minutes * 60 * 1000)
      .getTime()
      .toString();
  }
}
