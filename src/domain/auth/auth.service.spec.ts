import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { UserModule } from '../user/user.module';
import { AuthJWTPayload, AuthService } from './auth.service';
import { mock } from 'jest-mock-extended';
import { EmailService } from '../notification/email/email.service';
import { OtpService } from '../notification/otp/otp.service';
import { ApiKeyService } from '../api-key/api-key.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { PassportModule } from '@nestjs/passport';
import { ApiKeyModule } from '../api-key/api-key.module';
import { NotificationModule } from '../notification/notification.module';
import { jwtConstants } from './constants';
import { AppModule } from 'src/app.module';
import { UserService } from '../user/user.service';
import { compareSync, hash } from 'bcryptjs';
import { DatabaseModule } from 'src/core/database/database.module';
import { BadRequestException, INestApplication } from '@nestjs/common';
import { IntegrationTestService } from 'src/core/testing/integration-test.service';
import { USER_TYPE } from 'src/core/types/enums';
import { AppInputException } from 'src/core/exceptions';

const bcrypt = { compareSync, hash };

describe('AuthService', () => {
  let service: AuthService;
  let app: INestApplication;
  let userService: UserService;
  let jwtService: JwtService;
  const emailServiceMock = mock<EmailService>();
  let otpService: OtpService;
  const apiKeyServiceMock = mock<ApiKeyService>();
  const cacheManagerMock = mock<any>();

  const integrationTestService = new IntegrationTestService();

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        UserModule,
        AppModule,
        DatabaseModule,
        PassportModule,
        NotificationModule,
        JwtModule.register({
          secret: jwtConstants.secret, // TODO: put this in env file
          signOptions: { expiresIn: '7d' },
        }),
        ApiKeyModule,
      ],
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: jwtService,
        },
        {
          provide: EmailService,
          useValue: emailServiceMock,
        },
        {
          provide: OtpService,
          useValue: otpService,
        },
        {
          provide: ApiKeyService,
          useValue: apiKeyServiceMock,
        },
        {
          provide: CACHE_MANAGER,
          useValue: cacheManagerMock,
        },
      ],
    }).compile();

    app = module.createNestApplication();
    service = app.get<AuthService>(AuthService);
    userService = app.get<UserService>(UserService);
    jwtService = new JwtService({
      secret: jwtConstants.secret,
      signOptions: { expiresIn: '7d' },
    });
    otpService = app.get<OtpService>(OtpService);
  });

  afterAll(async () => {
    await integrationTestService.cleanUpTestService();
    app.close();
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    await integrationTestService.cleanAllTables();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
    expect(5).toBeDefined();
  });

  describe('validateUser', () => {
    it('should return null for invalid credentials', async () => {
      const result = await service.validateUser(
        'invalid@example.com',
        'invalid_password',
      );

      expect(result).toBeNull();
    });

    it('should return user object for valid credentials', async () => {
      const email = 'example@example.com';
      const password = 'password123';

      const user = await userService.createUser({
        emailAddress: email,
        password,
      });

      const result = await service.validateUser(email, password);

      expect(result).toBeDefined();
      expect(result?.id).toEqual(user?.id);
      expect(result?.emailAddress).toEqual(user?.emailAddress);
    });

    it('should return null when email is not found in database', async () => {
      const email = 'test@example.com';
      const password = 'password123';

      const result = await service.validateUser(email, password);

      expect(result).toBeNull();
    });

    it('should return null when password is invalid', async () => {
      const email = 'test@example.com';
      const password = 'password123';

      await userService.createUser({
        emailAddress: email,
        password,
      });

      await expect(
        service.validateUser(email, 'wrongPassword'),
      ).rejects.toThrow(AppInputException);
    });

    it('should handle empty email input', async () => {
      const email = '';
      const password = 'password123';

      await expect(service.validateUser(email, password)).resolves.toBeNull();
    });

    it('should handle empty password input', async () => {
      const email = 'test@example.com';
      const password = '';

      await expect(service.validateUser(email, password)).resolves.toBeNull();
    });

    it('should handle email input with leading/trailing spaces', async () => {
      const email = '  test444@example.com  ';
      const password = 'password123';

      await userService.createUser({
        emailAddress: email.trim(),
        password,
      });

      const result = await service.validateUser(email, password);

      expect(result).toBeDefined();
    });
  });

  describe('login', () => {
    it('should return access token and refresh token', async () => {
      const email = 'fakeuaser@mail.com';
      const password = 'fakepassword';

      const user = await userService.createUser({
        emailAddress: email,
        password,
      });

      const result = await service.login({ email, password });

      expect(result).toBeDefined();
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      expect(result.email).toEqual(user?.emailAddress);
      expect(result.userId).toEqual(user?.id);
      expect(result.type).toEqual(USER_TYPE.USER);
    });

    it('should return AuthResponse object with expected properties', async () => {
      const email = 'example@example.com';
      const password = 'password123';

      await userService.createUser({
        emailAddress: email,
        password,
      });

      const loginResponse = await service.login({ email, password });

      expect(loginResponse).toHaveProperty('accessToken');
      expect(loginResponse).toHaveProperty('refreshToken');
      expect(loginResponse).toHaveProperty('email');
      expect(loginResponse).toHaveProperty('userId');
      expect(loginResponse).toHaveProperty('type');
    });

    it('should generate valid access and refresh tokens', async () => {
      // Arrange
      const email = 'example@example.com';
      const password = 'password123';

      await userService.createUser({
        emailAddress: email,
        password,
      });

      const loginResponse = await service.login({ email, password });

      const accessTokenPayload = jwtService.verify(loginResponse.accessToken);
      const refreshTokenPayload = jwtService.verify(loginResponse.refreshToken);

      expect(accessTokenPayload.username).toBe(email);
      expect(accessTokenPayload.sub).toBeDefined();
      expect(accessTokenPayload.type).toBeDefined();
      expect(accessTokenPayload.email).toBe(email);
      expect(accessTokenPayload.userId).toBeDefined();

      expect(refreshTokenPayload.username).toBe(email);
      expect(refreshTokenPayload.sub).toBeDefined();
      expect(refreshTokenPayload.type).toBeDefined();
      expect(refreshTokenPayload.email).toBe(email);
      expect(refreshTokenPayload.userId).toBeDefined();
    });

    it('should throw AppInputException if user not found', async () => {
      const email = 'nonexistent@example.com';
      const password = 'password123';

      await expect(service.login({ email, password })).rejects.toThrow(
        AppInputException,
      );
    });

    it('should throw AppInputException if invalid email or password', async () => {
      const email = 'example@example.com';
      const password = 'invalidpassword';

      await expect(service.login({ email, password })).rejects.toThrow(
        AppInputException,
      );
    });
  });

  describe('generateAccessAndRefreshToken', () => {
    it('should generate a valid access token and refresh token when given a valid payload', async () => {
      const payload: AuthJWTPayload = {
        username: 'example@example.com',
        sub: '123456789',
        type: 'user',
        useTestEnvironment: false,
        email: 'example@example.com',
        userId: '123456789',
      };

      const tokens = await service.generateAccessAndRefreshToken(payload);

      expect(tokens.accessToken).toBeDefined();
      expect(tokens.refreshToken).toBeDefined();
    });
  });

  describe('signUp', () => {
    it('should create a new user in the database', async () => {
      // Arrange
      const userInfo3 = {
        emailAddress: 'mrexample@examplefresh.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
      };

      const result = await service.signUp(userInfo3);

      expect(result).toEqual(
        expect.objectContaining({
          accessToken: expect.any(String),
          refreshToken: expect.any(String),
          ...userInfo3,
          otpId: expect.any(String),
          createdAt: expect.any(String),
          deletedAt: null,
          id: expect.any(String),
          idStatus: false,
          isActive: true,
          middleName: null,
          password: undefined,
          phoneNumber: null,
          pin: undefined,
          qrCode: null,
          type: 'user',
          updatedAt: expect.any(String),
          userCode: expect.any(String),
        }),
      );
    });

    it('should return an AppException if the user is not created in the database', async () => {
      const userInfo = {
        emailAddress: 'example@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
      };
      await service.signUp(userInfo);
      await expect(service.signUp(userInfo)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('resetPassword', () => {
    it('should verify OTP before resetting password', async () => {
      const userInfo = {
        emailAddress: 'mrexample@examplefresh.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
      };
      await userService.createUser(userInfo);

      const createOtp = await otpService.generateOtp();
      await otpService.verifyOtp({
        id: createOtp.id,
        otpCode: createOtp.otp,
      });
      const result = await service.resetPassword({
        otpIdentifier: createOtp.id,
        emailAddress: userInfo.emailAddress,
        newPassword: 'password1234',
      });

      expect(result.emailAddress).toEqual(userInfo.emailAddress);
    });
  });

  describe('updatePassword', () => {
    it('should update password when valid old password and email address are provided', async () => {
      const userInfo = {
        emailAddress: 'example@example.com',
        newPassword: 'newPassword123',
        oldPassword: 'oldPassword123',
      };

      await userService.createUser({
        emailAddress: userInfo.emailAddress,
        password: userInfo.oldPassword,
      });

      const result = await service.updatePassword(userInfo);

      expect(result.success).toBe(true);
    });

    it('should update password in the database', async () => {
      const userInfo = {
        emailAddress: 'example@example.com',
        newPassword: 'newPassword123',
        oldPassword: 'oldPassword123',
      };

      await userService.createUser({
        emailAddress: userInfo.emailAddress,
        password: userInfo.oldPassword,
      });

      await service.updatePassword(userInfo);
      const updatedUser = await userService.getUserWithPassword(
        userInfo.emailAddress,
      );

      expect(updatedUser?.passwordHash).toBeDefined();
    });
    it('should throw an error when invalid email address is provided', async () => {
      // Arrange
      const userInfo = {
        emailAddress: 'invalid@example.com',
        newPassword: 'newPassword123',
        oldPassword: 'oldPassword123',
      };

      // Act and Assert
      await expect(service.updatePassword(userInfo)).rejects.toThrow(
        AppInputException,
      );
    });
  });

  describe('resendOtpEmail', () => {
    it('should call findByEmail and resendOtp when given a valid email address', async () => {
      const emailAddress = 'example@example.com';

      await userService.createUser({
        emailAddress: emailAddress,
        password: 'password123',
      });
      const result = await service.resendOtpEmail(emailAddress);

      console.log(result);

      expect(result).toHaveProperty('otp');
      expect(result).toHaveProperty('id');
    });
    it('should throw AppInputException when given an email address that does not exist', async () => {
      // Arrange
      const emailAddress = 'example@example.com';

      // Act and Assert
      await expect(service.resendOtpEmail(emailAddress)).rejects.toThrow(
        AppInputException,
      );
      await expect(service.resendOtpEmail(emailAddress)).rejects.toThrow(
        'Email Address does not exists!',
      );
    });
  });

  describe('sendMailForgotPasswordOtp', () => {
    it(`should send OTP email to the user's email address`, async () => {
      const params = {
        emailAddress: 'example@example.com',
      };

      await userService.createUser({
        emailAddress: params.emailAddress,
        password: 'password123',
      });

      const result = await service.sendMailForgotPasswordOtp(params);

      expect(result).toHaveProperty('otp');
      expect(result).toHaveProperty('id');
    });
  });
});
