import { Test, TestingModule } from '@nestjs/testing';
import { AccessLocationsService } from './access-locations.service';
import { INestApplication } from '@nestjs/common';
import { v4 as uuidV4 } from 'uuid';
import { IntegrationTestService } from 'src/core/testing/integration-test.service';
import { DatabaseModule } from 'src/core/database/database.module';
import { OrganizationService } from '../organization/organization.service';

import { UserService } from '../user/user.service';
import { ApiKeyService } from '../api-key/api-key.service';
import { JwtService } from '@nestjs/jwt';
import { EventEmitter2 } from '@nestjs/event-emitter';

describe('AccessLocationsService', () => {
  let service: AccessLocationsService;
  let userService: UserService;
  let organizationService: OrganizationService;
  let app: INestApplication;

  const integrationTestService = new IntegrationTestService();

  beforeAll(async () => {
    await integrationTestService.initialize();

    const module: TestingModule = await Test.createTestingModule({
      imports: [DatabaseModule],
      providers: [
        ApiKeyService,
        JwtService,
        UserService,
        EventEmitter2,
        OrganizationService,
        AccessLocationsService,
      ],
    }).compile();

    app = module.createNestApplication();
    service = app.get<AccessLocationsService>(AccessLocationsService);
    organizationService = app.get<OrganizationService>(OrganizationService);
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

  describe('createAccessLocation', () => {
    it('should create an access location', async () => {
      const user = await userService.createUser({
        emailAddress: 'test@gmail.com',
        password: 'testpassword',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '12345678',
      });

      const organization = await organizationService.createOrganization(
        {
          name: 'Test organization',
          size: 'testmedium',
          website: 'testwebsite.com',
        },
        user?.id ?? '',
      );

      const params = {
        name: 'Test name',
        businessId: organization.id,
      };

      const accessLocation = await service.createAccessLocation(params);

      expect({
        name: params.name,
        businessId: params.businessId,
        businessName: organization.name,
      }).toEqual({
        name: accessLocation.name,
        businessId: accessLocation.businessId,
        businessName: accessLocation.businessName,
      });
    });

    it('should fail with invalid orgainization id', async () => {
      let errorMessage = '';
      try {
        await service.createAccessLocation({
          name: 'Test name',
          businessId: uuidV4(),
        });
      } catch (e) {
        errorMessage = e.validationErrors[0].description;
      }

      expect(errorMessage).toEqual('Organization does not exist');
    });
  });

  describe('findAccessLocation', () => {
    it('should get an Access location by ID and business Id', async () => {
      const user = await userService.createUser({
        emailAddress: 'test@gmail.com',
        password: 'testpassword',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '12345678',
      });

      const organization = await organizationService.createOrganization(
        {
          name: 'Test organization',
          size: 'testmedium',
          website: 'testwebsite.com',
        },
        user?.id ?? '',
      );

      const params = {
        name: 'Test name',
        businessId: organization.id,
      };

      const accessLocation = await service.createAccessLocation(params);

      const foundAccessLocation = await service.getAccessLocation(
        accessLocation.businessId,
        accessLocation.id,
      );

      expect({
        foundAccessLocation,
      }).toBeDefined();
      expect(accessLocation.id).toEqual(foundAccessLocation?.id);
    });
  });

  describe('updateAccessLocation', () => {
    it('should update an Access location', async () => {
      const user = await userService.createUser({
        emailAddress: 'test@gmail.com',
        password: 'testpassword',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '12345678',
      });

      const organization = await organizationService.createOrganization(
        {
          name: 'Test organization',
          size: 'testmedium',
          website: 'testwebsite.com',
        },
        user?.id ?? '',
      );

      const params = {
        name: 'Test name',
        businessId: organization.id,
      };

      const accessLocation = await service.createAccessLocation(params);
      const updatedAccessLocation = await service.updateAccessLocation(
        { name: 'updated test name' },
        accessLocation.id,
        accessLocation.businessId,
      );
      expect({
        updatedAccessLocation,
      }).toBeDefined();
      expect(updatedAccessLocation.name).toEqual('updated test name');
    });
  });
});
