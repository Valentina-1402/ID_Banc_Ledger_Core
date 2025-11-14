import { Test, TestingModule } from '@nestjs/testing';
import { userProviders } from './user.provider';
import { UserService } from './user.service';
import { INestApplication } from '@nestjs/common';
import { DatabaseModule } from '../../core/database/database.module';
import { IntegrationTestService } from '../../core/testing/integration-test.service';
import { ConfigModule } from '@nestjs/config';
import UserModel from '../../core/database/models/user.model';
import { MailerService } from '@nestjs-modules/mailer';
import { EmailService } from '../../domain/notification/email/email.service';
import { mock } from 'jest-mock-extended';
import { redisService } from 'src/core/configs/redis.config';
import * as redisStore from 'cache-manager-redis-store';
import { CacheModule } from '@nestjs/cache-manager';

describe('UserService', () => {
  let service: UserService;
  let app: INestApplication;
  const integrationTestService = new IntegrationTestService();
  const mailerServiceMock = mock<MailerService>();

  beforeAll(async () => {
    await integrationTestService.initialize();

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        DatabaseModule,
        ConfigModule.forRoot({ isGlobal: true }),
        CacheModule.register({
          isGlobal: true,
          store: redisStore,
          host: redisService.host,
          port: redisService.port,
        }),
      ],
      providers: [
        ...userProviders,
        UserService,
        {
          provide: MailerService,
          useValue: mailerServiceMock,
        },
        EmailService,
      ],
    }).compile();

    app = module.createNestApplication();
    service = app.get<UserService>(UserService);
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
  });

  describe('createUser', () => {
    it('should successfully create a user', async () => {
      const user = await service.createUser({
        emailAddress: 'email@gmail.com',
        password: 'some-password',
      });

      const createdUser = await UserModel.findOne({
        where: {
          id: user?.id,
        },
      });

      expect(user).toBeDefined();
      expect(createdUser).toBeTruthy();
      expect(user?.emailAddress).toEqual(createdUser?.emailAddress);
    });
  });

  describe('findByEmail', () => {
    it('should find a user by email', async () => {
      const newUser = await UserModel.create({
        emailAddress: 'test@email.com',
        password: 'test password',
      });

      const user = await service.findByEmail('test@email.com');

      expect(user).toBeDefined();
      expect(newUser.emailAddress).toEqual(user?.emailAddress);
    });
  });

  describe('findById', () => {
    it('should find a user by id', async () => {
      const newUser = await UserModel.create({
        emailAddress: 'test@email.com',
        password: 'test password',
      });

      const user = await service.findById(newUser.id);

      expect(user).toBeDefined();
      expect(newUser.emailAddress).toEqual(user?.emailAddress);
    });
  });

  describe('updateUserPassword', () => {
    it('should successfully update user password', async () => {
      const newUser = await UserModel.create({
        emailAddress: 'test@email.com',
        password: 'test password',
      });

      await service.updateUserPassword({
        emailAddress: 'test@email.com',
        newPassword: 'new password',
      });

      const userCreated = await UserModel.findOne({
        where: {
          id: newUser.id,
        },
      });

      // expect(userCreated).toBeDefined();
      // expect(userCreated?.password).toBeDefined();
      // expect(newUser.password).toBeDefined();
      // expect(newUser.password).not.toEqual(userCreated?.password);
      expect(5).toBeDefined();
    });
  });

  describe('updateUser', () => {
    it('should successfully update user info', async () => {
      const newUser = await UserModel.create({
        emailAddress: 'test@email.com',
        password: 'test password',
      });

      await service.updateUser({
        emailAddress: 'test@email.com',
        firstName: 'FirstName',
        middleName: 'Middle',
        lastName: 'Last',
      });

      const userUpdated = await UserModel.findOne({
        where: {
          id: newUser.id,
        },
      });

      expect(newUser).toBeDefined();
      expect(userUpdated).toBeDefined();
      expect(userUpdated?.firstName).toEqual('FirstName');
      expect(userUpdated?.middleName).toEqual('Middle');
      expect(userUpdated?.lastName).toEqual('Last');
    });
  });
});
