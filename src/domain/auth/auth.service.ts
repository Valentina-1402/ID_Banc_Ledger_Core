/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { UserService } from '../user/user.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { AppInputException, AppException } from '../../core/exceptions';
import { EmailService } from '../notification/email/email.service';
import { OTPCHANNELS, OtpService } from '../notification/otp/otp.service';
import { ApiContext } from '../../core/types/models/auth.representation';
import { jwtConstants } from './constants';
import {
  AuthResponse,
} from '../../core/http/responses/models/auth.response';
import { ApiKeyService } from '../api-key/api-key.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { SmsService } from '../notification/sms/sms.service';
import { APP_REPOSITORIES } from 'src/core/constants';
import { UserRepository } from 'src/core/database/repositories/user.repo';

export interface AuthJWTPayload {
  username?: string;
  sub: string;
  type?: string;
  useTestEnvironment?: boolean;
  email: string;
  twoFaEnabled?: string;
  userId?: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private readonly emailService: EmailService,
    private readonly smsService: SmsService,
    private readonly otpService: OtpService,
    private readonly apiKeyService: ApiKeyService,
    @Inject(CACHE_MANAGER) private cacheService: Cache,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
  ) {}

  async validateUserEmailLogin(email: string, pass: string): Promise<any> {
    const userInfo = await this.userService.getUserWithPassword(email);

    if (!userInfo) return null;

    const { passwordHash, user } = userInfo;

    if(!passwordHash)throw new AppInputException('Kindly reset your password to continue');

    const isValidPassword = bcrypt.compareSync(pass, passwordHash);
    if (!isValidPassword)
      throw new AppInputException('invalid email or password');
    return user;
  }

  async validateUserPhoneLogin(phone: string, pass: string): Promise<any> {
    const userInfo = await this.userService.getUserWithPasswordByPhoneNumber(
      phone,
    );

    if (!userInfo) return null;

    const { passwordHash, user } = userInfo;
    if(!passwordHash)throw new AppInputException('Kindly reset your password to continue');

    const isValidPassword = bcrypt.compareSync(pass, passwordHash);
    if (!isValidPassword)
      throw new AppInputException('invalid phone number or password');
    return user;
  }

  async login({
    email,
    phone,
    password,
  }: {
    email?: string;
    phone?: string;
    password: string;
  }): Promise<AuthResponse> {
    let user: any = null;
    if (email) {
      user = await this.validateUserEmailLogin(email, password);
    }

    if (phone && !user) {
      user = await this.validateUserPhoneLogin(phone, password);
    }

    if (!user) {
      throw new AppInputException('user not found');
    }
    const payload: AuthJWTPayload = {
      username: user.emailAddress,
      sub: user.id,
      type: user.type,
      useTestEnvironment: false,
      email: user.emailAddress,
      twoFaEnabled: user.twoFaEnabled,
      userId: user.id,
    };
    const tokens = await this.generateAccessAndRefreshToken(payload);
    return await this.additionalLoginInformation(
      {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        email: user.emailAddress,
        userId: user.id,
        type: user.type,
        phoneNumber: user.phoneNumber ?? '',
        gender: user.sex ?? '',
      },
      user,
    );
  }

  async getLoginOtp(params: { phoneNumber: string }) {
    const user = await this.userService.findByPhoneNumber(params.phoneNumber);
    if (!user) {
      throw new AppInputException('Invalid User!');
    }
    if (!user.phoneNumber) {
      throw new AppInputException('Phone Number not found!');
    }
    const otp = await this.otpService.sendPhoneOtp({
      phoneNumber: user.phoneNumber,
    });
    return otp.id;
  }

  async otpLogin(
    phoneNumber: string,
    otp: string,
    otpId: string,
  ): Promise<AuthResponse> {
    const user = await this.userService.findByPhoneNumber(phoneNumber);
    if (!user) {
      throw new AppInputException('Invalid User!');
    }
    const otpVerified = await this.otpService.verifyOtp({
      id: otpId,
      otpCode: otp,
    });
    if (!otpVerified.verified) {
      throw new AppInputException('Invalid OTP!');
    }
    const otpChannel = await this.otpService.getOtpChannel(otpId);
    if (otpChannel) {
      const update = {
        emailVerified: user.emailVerified ?? false,
        phoneVerified: user.phoneVerified ?? false,
      };
      switch (otpChannel) {
        case OTPCHANNELS.EMAIL:
          update.emailVerified = true;
          break;
        case OTPCHANNELS.PHONE:
          update.phoneVerified = true;
          break;
      }
      await this.userRepository.update(update, {
        where: { id: user.id },
      });
    }
    const payload: AuthJWTPayload = {
      username: user.emailAddress,
      sub: user.id,
      type: user.type,
      useTestEnvironment: false,
      email: user.emailAddress,
      userId: user.id,
    };
    const tokens = await this.generateAccessAndRefreshToken(payload);
    return await this.additionalLoginInformation(
      {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        email: user.emailAddress,
        phoneNumber: user.phoneNumber ?? '',
        userId: user.id,
        type: user.type,
        gender: user.sex ?? '',
      },
      user,
    );
  }

  async generateAccessAndRefreshToken(payload: AuthJWTPayload): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    const refreshToken = this.jwtService.sign(payload, {
      secret: jwtConstants.secret,
      expiresIn: jwtConstants.expiresIn,
    });
    const accessToken = this.jwtService.sign(payload, {
      expiresIn: '7d',
    });

    const cacheKey = refreshToken;

    this.cacheService.set(cacheKey, accessToken);

    return { accessToken, refreshToken };
  }

  async oAuthlogin(user: {
    userName: string;
    userId: string;
  }): Promise<AuthResponse> {
    const dbUser = await this.userService.findUserById(user.userId);
    const payload = {
      username: user.userName,
      sub: user.userId,
      type: dbUser.type,
      useTestEnvironment: false,
      email: dbUser.emailAddress,
      userId: dbUser.id,
    };
    const tokens = await this.generateAccessAndRefreshToken(payload);
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      email: dbUser.emailAddress,
      userId: dbUser.id,
      type: dbUser.type,
    };
  }

  async signUp(userInfo: {
    phoneNumber?: string;
    emailAddress?: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }) {
    // create user in db
    const user = await this.userService.createUser(userInfo);

    if (!user) {
      console.log('User not created!!');
      throw new AppException('Failed to create user!');
    }

    let otp;
    if (userInfo.emailAddress) {
      // TODO: Test mail and otp services here
      otp = await this.otpService.sendMailSignupOtp({
        emailAddress: userInfo.emailAddress,
      });
      this.emailService
        .sendUserConfirmationMail({
          emailAddress: userInfo.emailAddress,
        })
        .then(() => {
          this.logger.debug(
            `Confirmation Email sent to ${userInfo.emailAddress}`,
          );
        })
        .catch((e) => {
          this.logger.error(
            `Confirmation Email NOT sent to ${userInfo.emailAddress}, error: ${e.message}`,
          );
        });
    }

    const payload = {
      username: user?.emailAddress || user?.phoneNumber,
      sub: user?.id,
      type: user?.type,
      useTestEnvironment: false,
      email: user?.emailAddress,
      userId: user?.id,
    };

    const tokens = await this.generateAccessAndRefreshToken(payload);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      ...user,
      otpId: otp?.id,
      otp: otp?.otp,
    };
  }

  async resetPassword(params: {
    emailAddress: string;
    newPassword: string;
    otpIdentifier: string;
    otpCode?: string;
  }) {
    if (params.otpCode) {
      const verifyOtp = await this.verifyOtp({
        id: params.otpIdentifier,
        otp: params.otpCode,
      });
      if (!verifyOtp) throw new AppException('Invalid OTP code');
    }
    const otpVerified = await this.otpService.isVerified(params.otpIdentifier);

    if (!otpVerified) throw new AppInputException('Invalid OTP!');

    const user = await this.userService.updateUserPassword({
      newPassword: params.newPassword,
      emailAddress: params.emailAddress,
    });

    return user;
  }

  async updatePassword(userInfo: {
    emailAddress: string;
    newPassword: string;
    oldPassword: string;
  }) {
    const userData = await this.userService.getUserWithPassword(
      userInfo.emailAddress,
    );

    if (!userData) {
      throw new AppInputException('Invalid User!');
    }

    const { passwordHash } = userData;

    const oldPasswordIsValid = bcrypt.compareSync(
      userInfo.oldPassword,
      passwordHash,
    );

    if (!oldPasswordIsValid) {
      throw new AppInputException('Old password is not valid!');
    }

    await this.userService.updateUserPassword({
      newPassword: userInfo.newPassword,
      emailAddress: userInfo.emailAddress,
    });

    return {
      success: true,
    };
  }

  async resendOtpEmail(params: {
    emailAddress: string;
    phoneNumber: string;
  }): Promise<{
    otp: string;
    id: string;
  }> {
    const user = await this.userService.findByEmailOrPhoneNumber(params);
    if (!user) {
      throw new AppInputException('Email Address does not exists!');
    }
    return this.otpService.resendOtp({
      emailAddress: user.emailAddress,
    });
  }

  async sendMailForgotPasswordOtp(params: {
    emailAddress?: string;
    phoneNumber?: string;
  }): Promise<{
    otp: string;
    id: string;
  }> {
    if (!params.emailAddress && !params.phoneNumber) {
      throw new BadRequestException('Email Address or Phone Number required!');
    }
    const user = await this.userService.findByEmailOrPhoneNumber(params);
    if (!user) {
      throw new AppInputException('Email Address does not exists!');
    }

    return this.otpService.sendMailForgotPasswordOtp({
      emailAddress: user.emailAddress,
    });
  }

  async verifyOtp(otpData: { id: string; otp: string }): Promise<boolean> {
    const resp = await this.otpService.verifyOtp({
      id: otpData.id,
      otpCode: otpData.otp,
    });

    return resp.verified;
  }

  async verifyPassword(userId: string, password: string): Promise<boolean> {
    const checkUser = await this.userService.findUserById(userId);
    const userInfo = await this.userService.getUserWithPassword(
      checkUser.emailAddress,
    );

    if (!userInfo) throw new BadRequestException('user not found');

    const { passwordHash } = userInfo;

    const isValidPassword = bcrypt.compareSync(password, passwordHash);
    if (!isValidPassword)
      throw new BadRequestException('invalid email or password');
    return true;
  }

  async getApiUserInfo(apiKey: string): Promise<
    | {
        userId: string;
        userName: string;
        context?: ApiContext;
      }
    | undefined
  > {
    const apiKeyInfo = await this.apiKeyService.getApiKeyInfo(apiKey);
    console.log('api key:', apiKeyInfo);

    if (apiKeyInfo) {
      return {
        userId: apiKeyInfo.organizationOwnerId,
        userName: apiKeyInfo.ownerEmail,
        context: apiKeyInfo,
      };
    }
  }

  async createUserPin(params: {
    userId: string;
    pin: string;
  }): Promise<boolean> {
    const user = await this.userService.findUserById(params.userId);
    if (!user) {
      throw new AppInputException('Invalid User!');
    }
    await this.userService.updateUserPin({
      userId: params.userId,
      pin: params.pin,
    });
    return true;
  }

  async changeUserPin(params: {
    userId: string;
    pin: string;
    oldPin: string;
  }): Promise<boolean> {
    const user = await this.userService.findUserById(params.userId);
    if (!user) {
      throw new AppInputException('Invalid User!');
    }
    // confirm old pin
    const verifyPin = await this.verifyUserPin(params.userId, params.oldPin);
    if (!verifyPin) {
      throw new AppInputException('Invalid old pin!');
    }
    await this.userService.updateUserPin({
      userId: params.userId,
      pin: params.pin,
    });
    return true;
  }

  async verifyUserPin(userId: string, pin: string) {
    const user = await this.userService.findUserById(userId);
    if (!user) {
      throw new AppInputException('Invalid User!');
    }
    const hashedPin = await this.userService.getUserHashedPin({
      userId,
      pin,
    });
    if (!hashedPin) throw new AppInputException('user pin not found');
    if (!user) throw new AppInputException('user not found');
    const isValidPin = bcrypt.compareSync(pin, hashedPin);
    return isValidPin;
  }

  async getUserQrCode(userId: string) {
    const qrCode = await this.userService.getQRCode(userId);
    return qrCode;
  }

  async regenerateAccessToken(refreshToken: string): Promise<AuthResponse> {
    const isTokenBlacklisted = await this.userService.isTokenBlacklisted(
      refreshToken,
    );
    if (isTokenBlacklisted) {
      throw new BadRequestException('Invalid refresh token');
    }
    const payload: AuthJWTPayload = await this.jwtService.verifyAsync(
      refreshToken,
    );

    if (!payload) {
      throw new BadRequestException(
        'Invalid refresh token, please login again',
      );
    }

    this.blacklistToken(refreshToken);
    const user = await this.userService.findById(payload.sub);
    if (!user) {
      throw new BadRequestException('Invalid user');
    }
    const tokens = await this.generateAccessAndRefreshToken({
      username: user.emailAddress,
      sub: user.id,
      type: user.type,
      useTestEnvironment: false,
      email: user.emailAddress,
      userId: user.id,
    });
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      email: user.emailAddress,
      userId: user.id,
      type: user.type,
    };
  }

  async blacklistToken(token: string): Promise<void> {
    await this.userService.createBlacklistedToken({
      token,
      type: 'refresh',
    });
    const authToken = await this.cacheService.get(token);
    if (authToken) {
      await this.cacheService.del(token);
      await this.userService.createBlacklistedToken({
        token: authToken as string,
        type: 'access',
      });
    }
  }

  async updateUserProfile(
    userId: string,
    params: {
      firstName?: string;
      lastName?: string;
      middleName?: string;
      phoneNumber?: string;
    },
  ) {
    const user = await this.userService.updateUserProfile(userId, params);
    return user;
  }

  async sendPhoneOtp(userId: string) {
    const user = await this.userService.findUserById(userId);
    if (!user) {
      throw new AppInputException('user not found');
    }
    if (!user.phoneNumber) {
      throw new AppInputException('phone number not found');
    }
    const otp = await this.otpService.sendPhoneOtp({
      phoneNumber: user.phoneNumber,
    });
    return otp;
  }

  async additionalLoginInformation(response: any, user: any) {
    const info: any = {};

    const fullName = `${user.firstName} ${
      user.middleName != null ? user.middleName : ''
    } ${user.lastName}`;

    info.fullName = fullName
      .trim()
      .split(/[\s,\t,\n]+/)
      .join(' ');
    info.emailVerified = user.emailVerified ?? false;
    info.phoneNumberVerified = user.phoneVerified ?? false;
    const privateUser = await this.userRepository.findByPk(user.id); // don't want to change any structure of response object 
    info.isPinSet = privateUser?.pin != null ? true : false;

    return Object.assign(response, info);
  }
}
