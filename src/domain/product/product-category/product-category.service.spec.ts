import { AppInputException } from 'src/core/exceptions';
import { ProductCategoryService } from './product-category.service';
import { INestApplication } from '@nestjs/common';
import { IntegrationTestService } from 'src/core/testing/integration-test.service';
import { SVIX_APP_ENDPOINTS, SVIX_INSTANCE_DI_TOKEN } from 'src/core/constants';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseModule } from 'src/core/database/database.module';
import { ConfigService } from '@nestjs/config';
import { SvixIntegrationEventBusService } from 'src/domain/notification/event/svix/svix-integration-event-bus.service';
import { ProductCategoryRepository } from 'src/core/database/repositories/product-category.repo';
import { EventLogRepository } from 'src/core/database/repositories/event-log.repo';
import { ProductCategoryCreatedEvent } from 'src/core/events/product-category-created.event';

function extractErrorMessage(error: AppInputException): string {
  // console.log(error);
  // if (error.validationErrors[0]) {
  //     return error.validationErrors[0].description;
  // }
  const errMsg = error.message;

  if (errMsg.includes('(') && errMsg.includes(')')) {
    return errMsg.split('(')[1].split(')')[0] ?? '';
  }

  return errMsg;
}

describe('ProductCategoryService', () => {
  let service: ProductCategoryService;
  let app: INestApplication;
  const integrationTestService = new IntegrationTestService();
  let productCategoryRepository: ProductCategoryRepository;
  let eventLogRepository: EventLogRepository;
  const mockSvix = {
    application: {
      getOrCreate: jest.fn().mockResolvedValue({
        id: 'mockedId',
        name: 'Mocked Name',
        createdAt: new Date(),
      }),
    },
    endpoint: {
      list: async () => Promise.resolve({ data: SVIX_APP_ENDPOINTS }),
    },
    message: {
      create: jest.fn().mockResolvedValue(''),
    },
  };

  beforeAll(async () => {
    await integrationTestService.initialize();

    const module: TestingModule = await Test.createTestingModule({
      imports: [DatabaseModule],
      providers: [
        ProductCategoryService,
        ConfigService,
        {
          provide: SVIX_INSTANCE_DI_TOKEN,
          useValue: mockSvix,
        },
        SvixIntegrationEventBusService,
      ],
    }).compile();

    app = module.createNestApplication();
    service = app.get<ProductCategoryService>(ProductCategoryService);
    productCategoryRepository = new ProductCategoryRepository();
    eventLogRepository = new EventLogRepository();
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

  describe('create', () => {
    it('should successfully create product category', async () => {
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await service.create(productCategoryDto);
      expect(productCategory).toBeDefined();
      expect(productCategory.name).toEqual(productCategoryDto.name);
      const eventLog = await eventLogRepository.findOne();
      expect(eventLog).toBeDefined();
      expect(eventLog?.data).toBeDefined();
      const productCategoryCreatedEvent =
        eventLog?.data as unknown as ProductCategoryCreatedEvent;
      expect(productCategoryCreatedEvent.name).toEqual(productCategoryDto.name);
    });
  });

  describe('update', () => {
    it('should fail when invalid product-category-id is supplied', async () => {
      let errorMsg;
      const updateProductCategoryPayload = { name: 'Gadgets' };
      const productCategoryId = 'af23bfaa-66a2-47f5-9a8a-ffc2d525693b';
      try {
        await service.update(productCategoryId, updateProductCategoryPayload);
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Product Category not found');
      }
    });

    it('should successfully update a product category', async () => {
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await service.create(productCategoryDto);
      const updateProductCategoryPayload = { name: 'Gadgets' };
      const productCategoryId = productCategory.id;
      const productCategoryResponse = await service.update(
        productCategoryId,
        updateProductCategoryPayload,
      );
      expect(productCategoryResponse.name).toEqual(
        updateProductCategoryPayload.name,
      );
      const eventLogCountResult = await eventLogRepository.findAndCountAll();
      expect(eventLogCountResult).toBeDefined();
      expect(eventLogCountResult.count).toEqual(2);
    });
  });

  describe('list', () => {
    it('should successfully retrieve all product categories', async () => {
      const productCategoryDto = { name: 'Phones' };
      await service.create(productCategoryDto);
      const query = {};
      const productCategories = await service.list(query);
      expect(productCategories.length).toEqual(1);
    });

    it('should successfully query for product categories', async () => {
      const productCategoryDto = { name: 'Phones' };
      await service.create(productCategoryDto);
      const query = { name: 'Phones', active: true };
      const productCategories = await service.list(query);
      expect(productCategories.length).toEqual(1);
    });
  });

  describe('delete', () => {
    it('should fail when invalid product-category-id is supplied', async () => {
      let errorMsg;
      const productCategoryId = 'af23bfaa-66a2-47f5-9a8a-ffc2d525693b';
      try {
        await service.delete(productCategoryId);
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Product Category not found');
      }
    });

    it('should successfully delete a product category', async () => {
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await service.create(productCategoryDto);
      await service.delete(productCategory.id);
      const productCategoryCountResponse =
        await productCategoryRepository.findAndCountAll();
      expect(productCategoryCountResponse.count).toEqual(0);
      const eventLogCountResult = await eventLogRepository.findAndCountAll();
      expect(eventLogCountResult).toBeDefined();
      expect(eventLogCountResult.count).toEqual(2);
    });
  });
});
