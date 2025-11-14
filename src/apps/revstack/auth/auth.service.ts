import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { APP_REPOSITORIES } from "src/core/constants";
import { UserRepository } from "src/core/database/repositories/user.repo";
import { UserService } from "src/domain/user/user.service";
import { RevstackUserService } from "../user/user.service";
import { AuthService } from "src/domain/auth/auth.service";
import { OtpService } from "src/domain/notification/otp/otp.service";
import { AuthResponse } from "src/core/http/responses/models/auth.response";
import { AppException, AppInputException } from "src/core/exceptions";
import formatFunctions from "src/core/utils/format-functions";
import { StringUtil } from "src/core/utils/string-util";

@Injectable()
export class RevstackAuthService {
  private utils = formatFunctions;
  constructor(
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepo: UserRepository,
    private readonly authService: AuthService,
    private readonly otpService: OtpService,
    private readonly userService: UserService,
    private readonly revstackUserService: RevstackUserService
  ) {}

  async registerRevstackUser(params: {
    emailAddress: string;
    password: string;
    firstName?: string;
    lastName?: string;
    phoneNumber: string;
  }): Promise<{
    id: string;
    email: string;
    accessToken: string;
    refreshToken: string;
    otpId: string;
  }> {
    let newUser;
    let revstackUser;
    const usersExistWithBothEMailAndPhone =
      await this.userService.findUsersByEmailOrPhoneNumber({
        emailAddress: params.emailAddress,
        phoneNumber: StringUtil.normalizePhoneNumber(params.phoneNumber),
      });
    if (usersExistWithBothEMailAndPhone.length > 1) {
      throw new AppException(
        `Different users exists with this phone number and this email address. To continue, use their attached email or phone`
      );
    }
    let user = usersExistWithBothEMailAndPhone[0]
    if (user) {
      if (user.emailAddress && user.emailAddress !== params.emailAddress) {
        throw new AppException(
          `A user exists with this phone number but a different email address. To continue, sign up with the email that matches ${this.utils.hideEmail(
            user.emailAddress
          )}`
        );
      }
      if (
        user.phoneNumber &&
        user.phoneNumber !== StringUtil.normalizePhoneNumber(params.phoneNumber)
      ) {
        throw new AppException(
          `A user exists with this email address but a different phone number. To continue, sign up with the phone that matches ${this.utils.hidePhoneNumber(
            user.phoneNumber
          )}`
        );
      }

      if (!user.phoneNumber) {
        user = await this.userService.updateUser({
          emailAddress: user.emailAddress,
          phoneNumber: params.phoneNumber,
        });
      }
      if (!user.emailAddress) {
        user = await this.userService.updateUser({
          phoneNumber: user.phoneNumber,
          emailAddress: params.emailAddress,
        });
      }
      newUser = user;
      revstackUser = await this.revstackUserService.createUser(
        newUser.id,
        newUser.emailAddress
      );
    } else {
      newUser = await this.userService.createUser({
        emailAddress: params.emailAddress,
        password: params.password,
        firstName: params.firstName,
        lastName: params.lastName,
        phoneNumber: params.phoneNumber,
      });

      if (!newUser) throw new AppException("Failed to create user");

      revstackUser = await this.revstackUserService.createUser(
        newUser.id,
        newUser.emailAddress
      );
    }

    await this.userService.updateUserPassword({
      emailAddress: newUser.emailAddress,
      newPassword: params.password,
    });

    const otp = await this.otpService.RevstackMailSignupOtp(
      newUser.emailAddress
    );

    const payload = {
      sub: revstackUser.id,
      email: newUser.emailAddress,
      userId: revstackUser.id,
    };

    const tokens = await this.authService.generateAccessAndRefreshToken(
      payload
    );

    return {
      id: revstackUser.id,
      email: newUser.emailAddress,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      otpId: otp.id,
    };
  }

  async login(params: {
    emailAddress: string;
    password: string;
  }): Promise<AuthResponse> {
    const resp = await this.authService.login({
      email: params.emailAddress,
      password: params.password,
    });

    const revstackUser = await this.revstackUserService.findRevstackUserByEmail(
      params.emailAddress
    );
    if (!revstackUser)
      throw new BadRequestException(
        "User with email does not exist on revstack"
      );
    const payload = {
      sub: revstackUser.id,
      email: revstackUser.email,
      userId: revstackUser.id,
    };
    const tokens = await this.authService.generateAccessAndRefreshToken(
      payload
    );
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      email: revstackUser.email,
      userId: revstackUser.id,
      type: resp.type,
      revstackUserId: revstackUser.id,
    };
  }

  async forgotPasswordOtp(emailAddress: string): Promise<{
    otp?: string;
    id: string;
  }> {
    const user = await this.userService.findByEmail(emailAddress);
    if (!user) {
      throw new AppInputException("Email Address does not exists!");
    }

    const otp = await this.otpService.revstackForgotPasswordOtp({
      emailAddress: user.emailAddress,
    });

    return { id: otp.id };
  }

  async resendOtpEmail(emailAddress: string): Promise<{
    otp: string;
    id: string;
  }> {
    const user = await this.userService.findByEmail(emailAddress);
    if (!user) {
      throw new AppInputException("Email Address does not exists!");
    }
    return this.otpService.revstackResendEmailOtp({
      emailAddress: user.emailAddress,
    });
  }

  async resetPassword(params: {
    emailAddress: string;
    newPassword: string;
    otpIdentifier: string;
  }) {
    const response = await this.authService.resetPassword(params);

    return response;
  }

  async verifyOtp(otpData: { id: string; otp: string }): Promise<boolean> {
    const response = await this.authService.verifyOtp(otpData);

    return response;
  }

  async sendPhoneOtp(phone: string): Promise<{
    otp: string;
    id: string;
  }> {
    const user = await this.revstackUserService.findRevstackUserByPhone(phone);

    if (!user) {
      throw new AppInputException("revtack user not found");
    }

    if (!user.phoneNumber) {
      throw new AppInputException("phone number not found");
    }
    const otp = await this.otpService.revstackSendPhoneOtp({
      phoneNumber: user.phoneNumber,
    });
    return otp;
  }

  async createUserPin(params: {
    userId: string;
    pin: string;
  }): Promise<boolean> {
    const user = await this.revstackUserService.findRevstackUserById(
      params.userId
    );

    if (!user) {
      throw new AppInputException("revstack user not found");
    }

    const response = await this.authService.createUserPin({
      userId: user.userId,
      pin: params.pin,
    });

    return response;
  }

  async verifyUserPin(params: {
    userId: string;
    pin: string;
  }): Promise<boolean> {
    const user = await this.revstackUserService.findRevstackUserById(
      params.userId
    );

    if (!user) {
      throw new AppInputException("revstack user not found");
    }

    const response = await this.authService.verifyUserPin(
      user.userId,
      params.pin
    );

    return response;
  }
}
