import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AccessLocationsService } from '../access-locations/access-locations.service';
import { IntegrationTestService } from 'src/core/testing/integration-test.service';
import { DatabaseModule } from 'src/core/database/database.module';
import mock from 'jest-mock-extended/lib/Mock';
import { CheckinCheckoutService } from './checkin-checkout.service';
import { SvixIntegrationEventBusService } from '../notification/event/svix/svix-integration-event-bus.service';
import { UserService } from '../user/user.service';

describe('CheckInCheckOutService', () => {
  let service: CheckinCheckoutService;
  let app: INestApplication;

  const integrationTestService = new IntegrationTestService();
  const accessLocationsServiceMock = mock<AccessLocationsService>();
  const SvixServicMock = mock<SvixIntegrationEventBusService>();

  beforeAll(async () => {
    await integrationTestService.initialize();

    const module: TestingModule = await Test.createTestingModule({
      imports: [DatabaseModule],
      providers: [
        {
          provide: AccessLocationsService,
          useValue: accessLocationsServiceMock,
        },
        {
          provide: SvixIntegrationEventBusService,
          useValue: SvixServicMock,
        },
        UserService,
        CheckinCheckoutService,
      ],
    }).compile();

    app = module.createNestApplication();
    service = app.get<CheckinCheckoutService>(CheckinCheckoutService);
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

  describe('createLocationCheck', () => {
    it('should create a location check', async () => {
      const params = {
        type: 'check-in',
        accessLocationId: '1910efdd-085d-4c14-9ee0-c26bfa444f7d',
        accessLocationName: '64, Adewunmi Johnsone, Lagos, Nigeria',
        userId: '560b46b4-ff42-434a-9f56-88029bdf37bf',
        userName: 'Test Name',
        organizationId: '1a503c96-eba2-4fed-9190-32d338fcd315',
        organizationName: 'Test Organziation Nane',
      };

      const result = await service.createRecord(params);

      expect({
        type: result.type,
        accessLocationId: result.accessLocationId,
        accessLocationName: result.accessLocationName,
        userId: result.userId,
        userName: result.userName,
        organizationId: result.organizationId,
        organizationName: params.organizationName,
      }).toEqual({
        type: 'check-in',
        accessLocationId: '1910efdd-085d-4c14-9ee0-c26bfa444f7d',
        accessLocationName: '64, Adewunmi Johnsone, Lagos, Nigeria',
        userId: '560b46b4-ff42-434a-9f56-88029bdf37bf',
        userName: 'Test Name',
        organizationId: '1a503c96-eba2-4fed-9190-32d338fcd315',
        organizationName: 'Test Organziation Nane',
      });
    });
  });

  describe('find location check', () => {
    it('should find a location check by ID', async () => {
      const params = {
        type: 'check-in',
        accessLocationId: '1910efdd-085d-4c14-9ee0-c26bfa444f7d',
        accessLocationName: '64, Adewunmi Johnsone, Lagos, Nigeria',
        userId: '560b46b4-ff42-434a-9f56-88029bdf37bf',
        userName: 'Test Name',
        organizationId: '1a503c96-eba2-4fed-9190-32d338fcd315',
        organizationName: 'Test Organziation Nane',
      };

      const locationCheck = await service.createRecord(params);

      const result = await service.findById(locationCheck.id);

      expect(result.id).toEqual(locationCheck.id);
    });
  });
});
