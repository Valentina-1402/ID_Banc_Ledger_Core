import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { IbsOrganizationMemberRepository } from 'src/core/database/repositories/employee/ibs-organization-member.repo';
import { UserRepository } from "../../../../core/database/repositories/user.repo";
import { IbsUserRepository } from "../../../../core/database/repositories/employee/ibs-user.repo";
import { UserService } from 'src/domain/user/user.service';
import { IbsUserService } from '../user/user.service';
import { IbsUserDeviceService } from '../device/device.service';
import { RoleBasedAccessControlService } from '../rbac/rbac.service';
import { IbsOrganizationService } from '../organization/organization.service';
import { AuthService } from 'src/domain/auth/auth.service';
import { OtpService } from 'src/domain/notification/otp/otp.service';
import { EmailService } from 'src/domain/notification/email/email.service';
import { AppException, AppInputException } from 'src/core/exceptions';
import { ORGANIZATION_MEMBER_ROLE, ORGANIZATION_MEMBER_STATUS, IBS_USER_TYPE, ibsUserType } from 'src/core/types/enums';
import { IbsAuthResponse } from 'src/core/http/responses/models/ibs-auth.response';

@Injectable()
export class IbsAuthService {
  constructor(
    private readonly authService: AuthService,
    private readonly otpService: OtpService,
    private readonly userService: UserService,
    private readonly ibsUserService: IbsUserService,
    private readonly ibsUserDeviceService: IbsUserDeviceService,
    private emailService: EmailService,
    private roleBasedAccessControlService: RoleBasedAccessControlService,
    @Inject(APP_REPOSITORIES.IBS_ORGANIZATION)
    private ibsOrgService: IbsOrganizationService,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
    @Inject(APP_REPOSITORIES.IBS_USER)
    private readonly ibsUserRepo: IbsUserRepository,
    @Inject(APP_REPOSITORIES.IBS_MEMBER_ORGANIZATION)
    private ibsOrgMemberRepo: IbsOrganizationMemberRepository,
  ) {}

  async registerIbsUser(params: {
    emailAddress: string;
    password: string;
    firstName?: string;
    lastName?: string;
    phoneNumber: string;
    userRole?: IBS_USER_TYPE;
  }): Promise<{
    id: string;
    email: string;
    accessToken: string;
    refreshToken: string;
    otpId: string;
    otpCode: string;
    ibsUserId: string;
  }> {
    let newUser;
    let ibsUser;
    const user = await this.userService.findByEmail(params.emailAddress);

    if (user) {

      newUser = user;

      if (params.userRole)
      {
        let userRole = params.userRole;

        ibsUser = await this.ibsUserService.createUser(
          newUser.id,
          userRole
        );
      }

      ibsUser = await this.ibsUserService.createUser(
        newUser.id
      );

    } else {
      newUser = await this.userService.createUser({
        emailAddress: params.emailAddress,
        password: params.password,
        firstName: params.firstName,
        lastName: params.lastName,
        phoneNumber: params.phoneNumber,
      });

      if (!newUser) throw new AppException('Failed to create user');

      ibsUser = await this.ibsUserService.createUser(
        newUser.id
      );
    }

    let otp;
  
    // TODO: Test mail and otp services here
    otp = await this.otpService.sendMailSignupOtp({
      emailAddress: newUser.emailAddress,
    });

    this.emailService
      .sendUserConfirmationMail({
        emailAddress: newUser.emailAddress,
      });

    const payload = {
      sub: ibsUser.id,
      email: newUser.emailAddress,
      userId: ibsUser.id,
    };

    const tokens = await this.authService.generateAccessAndRefreshToken(
      payload,
    );

    return {
      id: newUser.id,
      email: newUser.emailAddress,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      otpId: otp.id,
      otpCode: otp.otp,
      ibsUserId: ibsUser.id
    };
  }

  async login(
    deviceId: string,
    params: {
    emailAddress: string;
    password: string;
  }
  ): Promise<IbsAuthResponse> {

    const coreUser = await this.ibsUserService.findUserByEmail(
      params.emailAddress,
    );

    let deviceVerificationOtp;

    if (!coreUser)
      throw new BadRequestException('invalid email or password');

    const ibsUser = await this.ibsUserService.findIbsUserByCoreUserId(coreUser.id);

    if (!ibsUser)
      throw new BadRequestException('User is not on the IBS Platform');

    if (ibsUser.emailVerified == false)
    {
      let otp
      otp = await this.otpService.resendOtp({
        emailAddress: coreUser.emailAddress,
      });

      return {
        otpCode: otp.otp,
        otpId: otp.id,
        unverifiedMessage: 'IBS is not verified. An OTP has been resent to verify your account'
      };
    }

    if ( (ibsUser.userRole != IBS_USER_TYPE.ADMIN) && (ibsUser.ibsOrganizationId != "NULL"))
    {
      const checkDeviceExistsAndVerified = await this.ibsUserDeviceService.checkDeviceExistsAndVerified(deviceId, ibsUser.id, ibsUser.ibsOrganizationId);

      const checkMemberRole = await this.ibsOrgMemberRepo.findOne({
        where: { ibsUserId: ibsUser.id, ibsOrganizationId: ibsUser.ibsOrganizationId },
      });
      
      if (!checkMemberRole)
        throw new BadRequestException('User does not belong to this IBS Organization');
  
      if ( ( checkMemberRole.role != IBS_USER_TYPE.ADMIN &&  !checkDeviceExistsAndVerified ) )
      {
        deviceVerificationOtp = await this.ibsUserDeviceService.requestNewDeviceOtpVerification(ibsUser.ibsOrganizationId, ibsUser.id, deviceId);

        return {
          ibsUserId: ibsUser.id,
          otpId: deviceVerificationOtp?.otpId,
          isDeviceVerified: deviceVerificationOtp?.isDeviceVerified
        };

      }

    }

    const resp = await this.authService.login({
      email: params.emailAddress,
      password: params.password,
    });

    const payload = {
      sub: coreUser.id,
      email: params.emailAddress,
      userId: coreUser.id,
    };

    const tokens = await this.authService.generateAccessAndRefreshToken(
      payload,
    );

    const userPrivileges = await this.roleBasedAccessControlService.getUserPrivileges(ibsUser.id);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      email: params.emailAddress,
      userId: coreUser.id,
      type: resp.type,
      ibsUserId: ibsUser.id,
      userPrivileges: userPrivileges
    };
  }

  async forgotPasswordOtp(emailAddress: string): Promise<{
    otp?: string;
    id: string;
  }> {
    const user = await this.userService.findByEmail(emailAddress);
    if (!user) {
      throw new AppInputException('Email Address does not exists!');
    }

    const otp = await this.otpService.sendMailForgotPasswordOtp({
      emailAddress: user.emailAddress,
    });

    return { id: otp.id };
  }

  async verifyUser(userId: string){

    const user = await this.userService.findById(userId);

    if (!user) {
      throw new AppInputException('User does not exists!');
    }

    const ibsUser = await this.ibsUserService.findIbsUserByCoreUserId(userId);

    if (!ibsUser) {
      throw new AppInputException('Ibs User does not exists!');
    }

    await this.userRepository.update(
      {
        emailVerified: true
      }, {
        where: { id: user.id },
      }
    );

    await this.ibsUserRepo.update(
      {
        emailVerified: true
      },
      {
        where: {
          userId: user.id
        },
      },
    );

    return true;
  }

  async verifyOTP(emailAddress: string): Promise<{
    otp?: string;
    id: string;
  }> {
    const user = await this.userService.findByEmail(emailAddress);
    if (!user) {
      throw new AppInputException('Email Address does not exists!');
    }

    const otp = await this.otpService.sendMailForgotPasswordOtp({
      emailAddress: user.emailAddress,
    });

    return { id: otp.id };
  }
}
