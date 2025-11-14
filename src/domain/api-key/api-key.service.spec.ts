import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseModule } from '../../core/database/database.module';
import { UserModule } from '../../domain/user/user.module';
import { IntegrationTestService } from '../../core/testing/integration-test.service';
import ApiKeyModel from '../../core/database/models/api-key.model';
import { UserService } from '../../domain/user/user.service';
import { API_KEY_TYPE } from '../../core/types/enums';
import { MailerService } from '@nestjs-modules/mailer';
import { mock } from 'jest-mock-extended';
import { ApiKeyService } from './api-key.service';

describe('ApiKeyService', () => {
  let service: ApiKeyService;
  let userService: UserService;
  let app: INestApplication;
  const mailerServiceMock = mock<MailerService>();

  const integrationTestService = new IntegrationTestService();

  beforeAll(async () => {
    await integrationTestService.initialize();

    const module: TestingModule = await Test.createTestingModule({
      imports: [DatabaseModule, UserModule],
      providers: [
        {
          provide: MailerService,
          useValue: mailerServiceMock,
        },
        ApiKeyService,
      ],
    }).compile();

    app = module.createNestApplication();
    service = app.get<ApiKeyService>(ApiKeyService);
    userService = app.get<UserService>(UserService);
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

  describe('generateApiKey', () => {
    it('should successfully generate api key organization', async () => {
      const owner = await userService.createUser({
        emailAddress: 'someemail@gmail.com',
        password: 'password',
      });
      // const organization = await OrganizationModel.create({
      //   name: 'some name',
      //   phoneNumber: '09028374834',
      //   address: 'Good Address',
      //   ownerId: owner?.id,
      //   state: 'lagos',
      //   email: 'mysample@mail.com',
      //   city: 'kuje',
      //   country: 'nigeria',
      // });

      const apiKeys = await service.generateApiKey({
        // organizationId: organization.dataValues.id,
        organizationId: owner?.id ?? '',
      });

      const apiKeysRecord = await ApiKeyModel.findOne({
        where: {
          ownerId: owner?.id,
        },
      });

      expect(owner).toBeDefined();
      expect(apiKeysRecord).toBeDefined();
      expect(apiKeys.liveKeys.privateKey).toEqual(
        apiKeysRecord?.dataValues.liveSecretKey,
      );
      expect(apiKeys.liveKeys.publicKey).toEqual(
        apiKeysRecord?.dataValues.livePublicKey,
      );
      expect(apiKeys.testKeys.privateKey).toEqual(
        apiKeysRecord?.dataValues.testSecretKey,
      );
      expect(apiKeys.testKeys.publicKey).toEqual(
        apiKeysRecord?.dataValues.testPublicKey,
      );
    });

    it('should fail when api key already exists for the organization', async () => {
      let errorMsg: string | undefined = undefined;

      const owner = await userService.createUser({
        emailAddress: 'someemail@gmail.com',
        password: 'password',
      });

      // const organization = await OrganizationModel.create({
      //   name: 'some name',
      //   phoneNumber: '09028374834',
      //   address: 'Good Address',
      //   ownerId: owner?.id,
      //   state: 'lagos',
      //   email: 'mysample@mail.com',
      //   city: 'kuje',
      //   country: 'nigeria',
      // });

      await service.generateApiKey({
        // organizationId: organization.dataValues.id,
        organizationId: owner?.id ?? '',
      });

      try {
        await service.generateApiKey({
          organizationId: owner?.id ?? '',
        });
      } catch (e) {
        errorMsg = e.validationErrors[0].description;
      }

      expect(owner).toBeDefined();
      expect(errorMsg).toEqual('API key already exists for the organization!');
    });
  });

  describe('re-generateApiKey', () => {
    it('should successfully re-generate api key organization', async () => {
      const owner = await userService.createUser({
        emailAddress: 'someemail@gmail.com',
        password: 'password',
      });
      // const organization = await OrganizationModel.create({
      //   name: 'some name',
      //   phoneNumber: '09028374834',
      //   address: 'Good Address',
      //   ownerId: owner?.id,
      //   state: 'lagos',
      //   email: 'mysample@mail.com',
      //   city: 'kuje',
      //   country: 'nigeria',
      // });

      const apiKeys = await service.generateApiKey({
        // organizationId: organization.dataValues.id,
        organizationId: owner?.id ?? '',
      });

      const apiKeysRegenerated = await service.reGenerateApiKey({
        // organizationId: organization.dataValues.id,
        organizationId: owner?.id ?? '',
        type: API_KEY_TYPE.TEST,
      });

      const apiKeysRecord = await ApiKeyModel.findOne({
        where: {
          // ownerId: organization.dataValues.id,
          ownerId: owner?.id,
        },
      });

      expect(owner).toBeDefined();
      expect(apiKeysRecord).toBeDefined();
      expect(apiKeys.liveKeys.privateKey).toEqual(
        apiKeysRecord?.dataValues.liveSecretKey,
      );
      expect(apiKeys.liveKeys.publicKey).toEqual(
        apiKeysRecord?.dataValues.livePublicKey,
      );
      expect(apiKeys.testKeys.privateKey).not.toEqual(
        apiKeysRegenerated.privateKey,
      );
      expect(apiKeys.testKeys.publicKey).not.toEqual(
        apiKeysRegenerated.publicKey,
      );
    });

    it('should fail when api key record does not exists for the organization', async () => {
      let errorMsg: string | undefined = undefined;

      const owner = await userService.createUser({
        emailAddress: 'someemail@gmail.com',
        password: 'password',
      });

      // const organization = await OrganizationModel.create({
      //   name: 'some name',
      //   phoneNumber: '09028374834',
      //   address: 'Good Address',
      //   ownerId: owner?.id,
      //   state: 'lagos',
      //   email: 'mysample@mail.com',
      //   city: 'kuje',
      //   country: 'nigeria',
      // });

      try {
        await service.reGenerateApiKey({
          // organizationId: organization.dataValues.id,
          organizationId: owner?.id ?? '',
          type: API_KEY_TYPE.LIVE,
        });
      } catch (e) {
        errorMsg = e.validationErrors[0].description;
      }

      expect(owner).toBeDefined();
      expect(errorMsg).toEqual(
        'API key record does not exist for the organization!',
      );
    });
  });
});
