/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Controller,
  Post,
  UseGuards,
  Request,
  Body,
  UseFilters,
  Get,
  Req,
  Patch,
  Query,
  Inject,
} from '@nestjs/common';
import { ApiBody, ApiResponse, ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RequestWithUser } from '../../core/types/models/user.representation';
import { BaseAppExceptionsFilter } from '../../core/exceptions';
import {
  successResponse,
  StandardResponseDto,
} from '../../core/http/responses/common.response';
import {
  AuthResponse,
  ChangeUserPin,
  CreateUserPin,
  RefreshTokenDTO,
  VerifyPasswordDto,
  VerifyPinDto,
} from '../../core/http/responses/models/auth.response';
import { UserResponse } from '../../core/http/responses/models/user.response';
import {
  LoginDto,
  PhoneLoginDto,
  PhoneOtpLoginDto,
  ResetPasswordDto,
  ResetPasswordOtpDto,
  SignupDto,
  UpdatePasswordDto,
  UpdateUserProfile,
  VerifyOtpDto,
} from './auth.dto';
import { AuthService } from './auth.service';
import { GoogleOauthGuard } from './guards/google-guard';
import { JwtAuthGuard } from './guards/jwt-guard';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { APP_REPOSITORIES } from 'src/core/constants';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
// import { cwd } from 'process';
// import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { PosTransactionRepository } from 'src/core/database/repositories/pos-transactions.repo';
import { FamilyRepository } from 'src/core/database/repositories/family/family.repo';

@ApiTags('auth')
@Controller('auth')
@UseFilters(new BaseAppExceptionsFilter())
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepo: UserRepository,
    @Inject(APP_REPOSITORIES.POS_TRANSACTION)
    private readonly posTxRepo: PosTransactionRepository,
    private readonly supabaseFileUploadService: SupabaseFileUploadService,
    @Inject(APP_REPOSITORIES.FAMILY)
    private readonly familyRepo: FamilyRepository,
  ) {}

  @Post('/login')
  @ApiBody({
    description: 'Login with email and password',
    type: LoginDto,
  })
  @ApiResponse({
    description: 'Login with email and password',
    type: AuthResponse,
  })
  async login(
    @Body() body: LoginDto,
  ): Promise<StandardResponseDto<AuthResponse>> {
    const auth = await this.authService.login(body);

    return successResponse(auth);
  }

  @Post('login/phone')
  @ApiBody({
    description: 'Login with phone and otp code',
    type: PhoneOtpLoginDto,
  })
  @ApiResponse({
    type: AuthResponse,
  })
  async loginWithPhone(
    @Body() body: PhoneOtpLoginDto,
  ): Promise<StandardResponseDto<AuthResponse>> {
    const auth = await this.authService.otpLogin(
      body.phoneNumber,
      body.otpCode,
      body.otpId,
    );

    return successResponse(auth);
  }

  @Post('login/phone/otp')
  @ApiBody({
    description: 'Send login otp to phone number',
    type: PhoneLoginDto,
  })
  async sendPhoneOtpCode(
    @Body() phoneNumber: PhoneLoginDto,
  ): Promise<StandardResponseDto<{ id: string }>> {
    const otpId = await this.authService.getLoginOtp(phoneNumber);
    return successResponse({ id: otpId });
  }

  @Get('google')
  @UseGuards(GoogleOauthGuard)
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  async auth() {}

  @Get('google/callback')
  @ApiResponse({
    description: 'Login with Google Oauth',
    type: AuthResponse,
  })
  @UseGuards(GoogleOauthGuard)
  async googleAuthCallback(
    @Req() req: any,
  ): Promise<StandardResponseDto<AuthResponse>> {
    const auth = await this.authService.oAuthlogin(req.user);

    return successResponse(auth);
  }

  @Post('/signup')
  @ApiBody({
    description: 'Create an account',
    type: SignupDto,
  })
  @ApiResponse({
    description: 'User info',
    type: UserResponse,
  })
  async signUp(
    @Request() req: any,
    @Body() body: SignupDto,
  ): Promise<StandardResponseDto<UserResponse>> {
    const profile = await this.authService.signUp(body);

    return successResponse(profile);
  }

  @Post('/otp/resend')
  @ApiBody({
    description: 'Resend otp email',
    type: ResetPasswordOtpDto,
  })
  async resendOtp(@Request() req: any, @Body() body: ResetPasswordOtpDto) {
    const otp = await this.authService.resendOtpEmail(body);
    return successResponse({ id: otp.id });
  }

  @Post('/password/reset/otp')
  @ApiBody({
    description: 'Send Password Reset otp email',
    type: ResetPasswordOtpDto,
  })
  async sendPasswordResetOtp(@Body() body: ResetPasswordOtpDto) {
    const otp = await this.authService.sendMailForgotPasswordOtp(body);
    return successResponse({ id: otp.id });
  }

  @Post('/password/reset')
  @ApiBody({
    description: 'Reset user password',
    type: ResetPasswordDto,
  })
  @ApiResponse({
    type: UserResponse,
  })
  async passwordReset(
    @Request() req: any,
    @Body() body: ResetPasswordDto,
  ): Promise<StandardResponseDto<UserResponse>> {
    const user = await this.authService.resetPassword(body);
    return successResponse(user);
  }

  @Post('/password/update')
  @ApiBody({
    description: 'Update user password',
    type: UpdatePasswordDto,
  })
  async updatePassword(
    @Request() req: any,
    @Body() body: UpdatePasswordDto,
  ): Promise<
    StandardResponseDto<{
      success: true;
    }>
  > {
    await this.authService.updatePassword(body);
    return successResponse({
      success: true,
    });
  }

  @Post('/otp/verify')
  @ApiBody({
    description: 'Verify OTP',
    type: VerifyOtpDto,
  })
  async verifyOtp(
    @Request() req: any,
    @Body() body: VerifyOtpDto,
  ): Promise<
    StandardResponseDto<{
      success: boolean;
    }>
  > {
    const success = await this.authService.verifyOtp({
      otp: body.otpCode,
      id: body.id,
    });

    return successResponse({
      success,
    });
  }

  @Post('/verify-password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiResponse({
    description: 'current app user',
    type: StandardResponseDto,
  })
  @ApiBody({
    description: 'verify password',
    type: VerifyPasswordDto,
  })
  async verifyPassword(
    @Request() req: RequestWithUser,
    @Body('password') password: string,
  ): Promise<StandardResponseDto<boolean>> {
    const user = await this.authService.verifyPassword(
      req.user.userId,
      password,
    );
    return successResponse(user);
  }

  @Post('user-pin')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiResponse({
    description: 'user pin',
    type: StandardResponseDto,
  })
  @ApiBody({
    description: 'user pin',
    type: CreateUserPin,
  })
  async createUserPin(
    @Request() req: RequestWithUser,
    @Body('pin') pin: CreateUserPin['pin'],
  ): Promise<StandardResponseDto<boolean>> {
    const user = await this.authService.createUserPin({
      userId: req.user.userId,
      pin,
    });
    return successResponse(user);
  }

  @Post('user-pin/change')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiResponse({
    description: 'change user pin',
    type: StandardResponseDto,
  })
  @ApiBody({
    description: 'change user pin',
    type: ChangeUserPin,
  })
  async changeUserPin(
    @Request() req: RequestWithUser,
    @Body() data: ChangeUserPin,
  ): Promise<StandardResponseDto<boolean>> {
    const user = await this.authService.changeUserPin({
      userId: req.user.userId,
      pin: data.pin,
      oldPin: data.oldPin,
    });
    return successResponse(user);
  }

  @Post('user-pin/verify')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiResponse({
    description: 'current app user',
    type: StandardResponseDto,
  })
  @ApiBody({
    description: 'verify pin',
    type: VerifyPinDto,
  })
  async verifyUserPin(
    @Request() req: RequestWithUser,
    @Body('pin') pin: string,
  ): Promise<StandardResponseDto<boolean>> {
    const verifyPin = await this.authService.verifyUserPin(
      req.user.userId,
      pin,
    );
    return successResponse(verifyPin);
  }

  @Get('user-qr-code')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async getUserQrCode(
    @Request() req: RequestWithUser,
  ): Promise<StandardResponseDto<string>> {
    const qrCode = await this.authService.getUserQrCode(req.user.userId);
    return successResponse(qrCode);
  }

  @Post('refresh-token')
  @ApiBody({
    type: RefreshTokenDTO,
  })
  async refreshToken(@Body() body: { refreshToken: string }) {
    const tokens = await this.authService.regenerateAccessToken(
      body.refreshToken,
    );
    return successResponse(tokens);
  }

  @Patch('update-profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async updateUserProfile(
    @Request() req: RequestWithUser,
    @Body() body: UpdateUserProfile,
  ) {
    const user = await this.authService.updateUserProfile(
      req.user.userId,
      body,
    );
    return successResponse(user);
  }

  @Get('/test')
  async testQuery(@Query() query: PaginationQueryDto) {
    // try {
    //   const filtPath = `${cwd()}/temp/output.csv`;
    //   const { url } = await this.supabaseFileUploadService.uploadFile({
    //     fileExtension: 'csv',
    //     filePath: filtPath,
    //     storagePath: 'public-excel',
    //     bucketName: 'excel-export-data',
    //     contentType: 'application/csv',
    //   });

    //   console.log('URL:', url);
    // } catch (e) {
    //   console.log(e);
    // }

    const queryInput = HttpResourceQuery.extractQuery(query);
    // const resp = await this.userRepo.fetchPaginatedData({
    //   pagination: {
    //     ...queryInput,
    //     filter: queryInput.filter
    //       ? {
    //           $and: [
    //             {
    //               organizationId: 'ddebe',
    //             },
    //             queryInput.filter,
    //           ],
    //         }
    //       : {
    //           organiztionId: 'ddebe',
    //         },
    //   },
    // });

    // const joinResp = await this.posTxRepo
    //   .query({
    //     filter: {
    //       $and: [{ amount: { $lte: 90 } }, { status: 'successful' }],
    //     },
    //   })
    //   .joinPosProfiles({
    //     include: true,
    //   })
    //   .joinWallet({})
    //   .joinCallbacks({
    //     include: true,
    //   })
    //   .execute();

    // PART ONE
    const joinResp = await this.posTxRepo
      .query({
        filter: {
          $and: [{ amount: { $lte: 90 } }, { status: 'successful' }],
        },
      })
      .execute();

    const familyResp = await this.familyRepo
      .query({
        filter: {
          familyName: 'Izi',
          organizationId: 'some id',
        },
      })
      .execute();

    console.log(queryInput);
    // PART TWO

    // const joinResp = await this.posTxRepo
    //   .query({
    //     filter: {
    //       $and: [
    //         { amount: { $lte: 90 } },
    //         { status: 'successful', transactionVerified: true },
    //       ],
    //     },
    //   })
    //   .joinSettlementGroup({
    //     include: true,
    //     on: {
    //       isCurrent: false,
    //       isApproved: true,
    //     },
    //   })
    //   .execute();

    return {
      joinResp,
      familyResp,
    };

    // PART 3
    // if (queryInput.filterWithJoin) {
    //   const joinResp = await this.posTxRepo
    //     .query({
    //       filter: queryInput.filterWithJoin.filter,
    //     })
    //     .join(queryInput.filterWithJoin.joins)
    //     .execute();

    //   return {
    //     joinResp,
    //   };
    // }
  }

  @Get('/phone-otp')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async sendPhoneOtp(@Request() req: RequestWithUser) {
    const resp = await this.authService.sendPhoneOtp(req.user.userId);
    return successResponse({ id: resp.id });
  }
}
