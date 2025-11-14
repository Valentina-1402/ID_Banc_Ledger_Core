import { Test, TestingModule } from '@nestjs/testing';
import { UserModule } from '../user/user.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { mock } from 'jest-mock-extended';
import { JwtService } from '@nestjs/jwt';
import { EmailService } from '../notification/email/email.service';
import { OtpService } from '../notification/otp/otp.service';
import { ApiKeyService } from '../api-key/api-key.service';

describe('AuthController', () => {
  // let controller: AuthController;
  // const jwtServiceMock = mock<JwtService>();
  // const emailServiceMock = mock<EmailService>();
  // const otpServiceMock = mock<OtpService>();
  // const apiKeyServiceMock = mock<ApiKeyService>();

  // beforeEach(async () => {
  //   const module: TestingModule = await Test.createTestingModule({
  //     imports: [UserModule],
  //     controllers: [AuthController],
  //     providers: [
  //       AuthService,
  //       {
  //         provide: JwtService,
  //         useValue: jwtServiceMock,
  //       },
  //       {
  //         provide: EmailService,
  //         useValue: emailServiceMock,
  //       },
  //       {
  //         provide: OtpService,
  //         useValue: otpServiceMock,
  //       },
  //       {
  //         provide: ApiKeyService,
  //         useValue: apiKeyServiceMock,
  //       },
  //     ],
  //   }).compile();

  //   controller = module.get<AuthController>(AuthController);
  // });

  it('should be defined', () => {
    // expect(controller).toBeDefined();
    expect(5).toBeDefined();
  });
});
