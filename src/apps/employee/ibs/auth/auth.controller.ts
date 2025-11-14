import {
  Body,
  Controller,
  Inject,
  Patch,
  Post,
  UseFilters,
} from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { AppInputException, BaseAppExceptionsFilter } from 'src/core/exceptions';
import {
 createIbsUserDTO, createIbsUserResponseDTO, ibsEmailVerificationDTO, ibsOTPVerificationDTO, ibsUserLoginDTO, VerifyDeviceOtpDto, verifyDeviceOtpResponseDTO, verifyIbsUserOtpDTO, VerifyUserOtpDto
} from '../dto/ibs-user.dto';
import { IbsUserDeviceService } from '../device/device.service';
import { IbsUserService } from '../user/user.service';
import { AuthenticatorService } from "../../../../domain/auth/authenticator/authenticator.service";
import { UserRepository } from "../../../../core/database/repositories/user.repo";
import { IbsUserRepository } from "../../../../core/database/repositories/employee/ibs-user.repo";
import { UserService } from "../../../../domain/user/user.service";
import { OtpService } from 'src/domain/notification/otp/otp.service';
import { AuthService } from 'src/domain/auth/auth.service';
import {IbsAuthService} from '../auth/auth.service'
import { StandardResponseDto, successResponse } from 'src/core/http/responses/common.response';

import { Register2FADto, Verify2FADto, ResetPasswordDto } from "../../../../domain/auth/auth.dto";
import { APP_REPOSITORIES } from 'src/core/constants';
import { DeviceCheck } from '../decorator/ibs.decorator';

@Controller('app/employee/ibs')
@UseFilters(BaseAppExceptionsFilter)
@ApiTags('app/employee/ibs')
@ApiSecurity({
  'x-api-key': [],
})
export class IbsAuthController {
  constructor(
    private authenticatorService: AuthenticatorService,
    private readonly ibsAuthService: IbsAuthService,
    private otpService: OtpService,
    private readonly authService: AuthService,
    private readonly ibsUserDeviceService: IbsUserDeviceService,
    private readonly ibsUserService: IbsUserService,
    private userService: UserService,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
    @Inject(APP_REPOSITORIES.IBS_USER)
    private readonly ibsUserRepo: IbsUserRepository,
  ) {}

  @Post('/auth/register')
  @ApiBody({
    type: createIbsUserDTO,
    description: 'Register User on Ibs',
  })
  @ApiResponse({
    type: createIbsUserResponseDTO,
  })
  async registerUser(
    @Body() body: createIbsUserDTO ,
  ): Promise<StandardResponseDto<createIbsUserResponseDTO>> {
    const resp = await this.ibsAuthService.registerIbsUser(body);

    return successResponse(resp);
  }

  @Post('/two-factor-auth/register')
    @ApiBody({
        type: Register2FADto
    })
    @ApiOperation({
        summary: 'An endpoint to register 2fa for a user that exists on our system',
    })
    async register2fa(@Body() data: Register2FADto) {
        const response = await this.authenticatorService.register2FA(data);
        return successResponse(response);
    }

    @Post('/two-factor-auth/verify')
      @ApiBody({
          type: Verify2FADto
      })
      @ApiOperation({
          summary: 'An endpoint to verify 2fa for a user that exists on our system',
      })
      async verify2fa(@Body() data: Verify2FADto) {
          const response = await this.authenticatorService.verify2FA(data);

          return successResponse(response);
      }

    @Post('/auth/otp/verify')
    @ApiBody({
      description: 'Verify OTP',
      type: VerifyUserOtpDto,
    })
    async verifyOtp(
      @Body() body: VerifyUserOtpDto,
    ): Promise<
      StandardResponseDto<verifyIbsUserOtpDTO>
    > {

      const user = await this.userService.findByEmail(body.email);
      if (!user) {
        throw new AppInputException('Invalid User!');
      }

      const otpServiceResponse = await this.otpService.verifyOtp({
        id: body.id,      
        otpCode: body.otpCode,
      });

      if (!otpServiceResponse.verified) throw new AppInputException('Invalid OTP code.');

      await this.ibsAuthService.verifyUser( user.id );

      const resp = {
        userId : user.id,
        email: user.emailAddress,
        firstName: user.firstName,
        lastName: user.lastName,
        verified: otpServiceResponse.verified
      }

      return successResponse(resp);
    }

    @Post('/auth/otp/resend-email-otp')
    @ApiBody({
      type: ibsEmailVerificationDTO,
      description: 'Resend email OTP',
    })
    @ApiResponse({
      type: ibsEmailVerificationDTO,
    })
    async resendEmailOtp(@Body() body: { emailAddress: string }) {
      
      const resp = await this.otpService.resendOtp({
        emailAddress: body.emailAddress,
      });
  
      return successResponse(resp);
    }

    @Post('auth/login')
    @ApiBody({
      type: ibsUserLoginDTO,
      description: 'IBS users login',
    })
    @ApiResponse({
      type: createIbsUserResponseDTO,
    })
    async login(
      @DeviceCheck() deviceId: string,
      @Body() body: { emailAddress: string; password: string }
      ) {

      const resp = await this.ibsAuthService.login(deviceId, body);
  
      return successResponse(resp);
    }

    @Post('auth/forgot-password')
    @ApiBody({
      type: ibsEmailVerificationDTO,
      description: 'Forgot password',
    })
    @ApiResponse({
      type: ibsOTPVerificationDTO,
    })
    async forgotPasswordOtp(@Body() body: { emailAddress: string }) {
      const resp = await this.ibsAuthService.forgotPasswordOtp(body.emailAddress);
  
      return successResponse(resp);
    }
  
    @Post('auth/reset-password')
    @ApiBody({
      type: ResetPasswordDto,
      description: 'Reset password',
    })
    async resetPassword(@Body() body: ResetPasswordDto) {
      const resp = await this.authService.resetPassword(body);
  
      return successResponse(resp);
    }

    @Patch('/auth/otp/verify-device')
    @ApiBody({
      description: 'Verify Device OTP',
      type: VerifyDeviceOtpDto,
    })
    async verifyDeviceOtp(
      @DeviceCheck() deviceId: string,
      @Body() body: VerifyDeviceOtpDto,
    ): Promise<
      StandardResponseDto<verifyDeviceOtpResponseDTO>
    > {
      
      const otpServiceResponse = await this.otpService.verifyOtp({
        id: body.id,      
        otpCode: body.otpCode,
      });

      if (!otpServiceResponse.verified) throw new AppInputException('Invalid OTP code.');

      const ibsDeviceVerify = await this.ibsUserDeviceService.verifyDevice( body.ibsUserId, deviceId);

      let resp;

      if(ibsDeviceVerify)
      {
        resp = {
          verified: true
        }
        return successResponse(resp);
      }

      resp = {
        verified: false
      }
  
      return successResponse(resp);


    }


}