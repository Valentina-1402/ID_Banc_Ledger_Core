import { IntegrationTestService } from 'src/core/testing/integration-test.service';
import { ProductService } from './product.service';
import { INestApplication } from '@nestjs/common';
import { DatabaseModule } from 'src/core/database/database.module';
import { Test, TestingModule } from '@nestjs/testing';
import {
  Product_Inventory_Type,
  Product_Type,
  Product_Variant_Status,
} from 'src/core/types/enums/product.enums';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { SvixIntegrationEventBusService } from '../notification/event/svix/svix-integration-event-bus.service';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import { ConfigService } from '@nestjs/config';
import {
  PRODUCT_IMAGES_BUCKET_NAME,
  PRODUCT_IMAGES_STORAGE_PATH,
  SVIX_APP_ENDPOINTS,
  SVIX_INSTANCE_DI_TOKEN,
} from 'src/core/constants';
import { AppInputException } from 'src/core/exceptions';
import { ProductCategoryRepository } from 'src/core/database/repositories/product-category.repo';
import { EventLogRepository } from 'src/core/database/repositories/event-log.repo';
import { ProductCreatedEvent } from 'src/core/events/product-created-event';
import { ProductRepository } from 'src/core/database/repositories/product.repo';
import { ProductVariantRepository } from 'src/core/database/repositories/product-variant.repo';
import { Readable } from 'stream';
import { UploadProductImageDto } from './dto/product.dto';
import { extname } from 'path';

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

describe('ProductService', () => {
  let service: ProductService;
  let app: INestApplication;
  const integrationTestService = new IntegrationTestService();
  let userRespository: UserRepository;
  let organizationRepository: OrganizationRepository;
  let productCategoryRepository: ProductCategoryRepository;
  let productRepository: ProductRepository;
  let eventLogRepository: EventLogRepository;
  let productVariantRepository: ProductVariantRepository;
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

  const mockSupabaseFileUploadService = {
    uploadFile: async () =>
      Promise.resolve({ url: 'https://mock-image-215x215.com' }),
  };

  beforeAll(async () => {
    await integrationTestService.initialize();

    const module: TestingModule = await Test.createTestingModule({
      imports: [DatabaseModule],
      providers: [
        ProductService,
        ConfigService,
        {
          provide: SVIX_INSTANCE_DI_TOKEN,
          useValue: mockSvix,
        },
        SvixIntegrationEventBusService,
        {
          provide: SupabaseFileUploadService,
          useValue: mockSupabaseFileUploadService,
        },
      ],
    }).compile();

    app = module.createNestApplication();
    service = app.get<ProductService>(ProductService);
    userRespository = new UserRepository();
    organizationRepository = new OrganizationRepository();
    productCategoryRepository = new ProductCategoryRepository();
    productRepository = new ProductRepository();
    eventLogRepository = new EventLogRepository();
    productVariantRepository = new ProductVariantRepository();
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

  describe('createProduct', () => {
    it('should reject invalid organization-id value', async () => {
      let errorMsg = '';
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: 'af23bfaa-66a2-47f5-9a8a-ffc2d525693b',
        productCategoryId: 'invalid-product-category-id',
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [],
        displayOnShop: true,
      };
      try {
        await service.createProduct(createProductDto);
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Organization not found');
      }
    });

    it('should reject invalid product-category-id value', async () => {
      let errorMsg = '';
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: 'af23bfaa-66a2-47f5-9a8a-ffc2d525693b',
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [],
        displayOnShop: true,
      };

      try {
        await service.createProduct(createProductDto);
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Product Category not found');
      }
    });

    it('should persist a product', async () => {
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      expect(product).toBeDefined();
      expect(product.name).toEqual(createProductDto.name);
      const eventLog = await eventLogRepository.findOne();
      expect(eventLog).toBeDefined();
      expect(eventLog?.data).toBeDefined();
      const productCreatedEvent =
        eventLog?.data as unknown as ProductCreatedEvent;
      expect(productCreatedEvent.name).toEqual(createProductDto.name);
    });
  });

  describe('updateProduct', () => {
    it('should reject invalid product-id', async () => {
      let errorMsg;
      const productUpdateDto = {
        price: '70,000',
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        name: 'Infinix smart 7 plus',
        organizationId: 'af23bfaa-66a2-47f5-9a8a-ffc2d525693b',
        productCategoryId: 'af23bfaa-66a2-47f5-9a8a-ffc2d525693b',
        productId: 'af23bfaa-66a2-47f5-9a8a-ffc2d525693b',
        type: Product_Type.SELLING_PRODUCT_TYPE,
        newImageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        toDeleteProductImageIds: ['af23bfaa-66a2-47f5-9a8a-ffc2d525693b'],
      };
      try {
        await service.updateProduct(productUpdateDto);
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Unrecognized Product ID.');
      }
    });

    it('should reject invalid organization-id', async () => {
      let errorMsg;
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      const productUpdateDto = {
        price: '70,000',
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        name: 'Infinix smart 7 plus',
        organizationId: 'af23bfaa-66a2-47f5-9a8a-ffc2d525693b',
        productCategoryId: 'af23bfaa-66a2-47f5-9a8a-ffc2d525693b',
        productId: product.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        newImageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        toDeleteProductImageIds: ['af23bfaa-66a2-47f5-9a8a-ffc2d525693b'],
      };
      try {
        await service.updateProduct(productUpdateDto);
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Unrecognized Organization ID');
      }
    });

    it('should reject invalid product-category-id', async () => {
      let errorMsg;
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      const productUpdateDto = {
        price: '70,000',
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        name: 'Infinix smart 7 plus',
        organizationId: product.organizationId,
        productCategoryId: 'af23bfaa-66a2-47f5-9a8a-ffc2d525693b',
        productId: product.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        newImageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        toDeleteProductImageIds: ['af23bfaa-66a2-47f5-9a8a-ffc2d525693b'],
      };
      try {
        await service.updateProduct(productUpdateDto);
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Unrecognized Product Category ID!');
      }
    });

    it('should reject when trying to update a product is of inventoryType is unlimited and availableQuantity is passed', async () => {
      let errorMsg;
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.UNLIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      const productUpdateDto = {
        price: '70,000',
        name: 'Infinix smart 7 plus',
        organizationId: product.organizationId,
        productCategoryId: product.categoryId,
        availableQuantity: 30,
        productId: product.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        newImageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        toDeleteProductImageIds: ['af23bfaa-66a2-47f5-9a8a-ffc2d525693b'],
      };
      try {
        await service.updateProduct(productUpdateDto);
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual(
          'Quantity can only be updated for Products with Limited Inventory!',
        );
      }
    });
    it('should reject with name value for another product', async () => {
      let errorMsg;
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const createProductdTO2 = {
        ...createProductDto,
        name: 'Infinix smart 8',
      };
      const product = await service.createProduct(createProductDto);
      await service.createProduct(createProductdTO2);
      const productUpdateDto = {
        price: '70,000',
        name: 'Infinix smart 8',
        organizationId: product.organizationId,
        productCategoryId: product.categoryId,
        availableQuantity: 30,
        productId: product.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        newImageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        toDeleteProductImageIds: [product.images[0].id],
      };
      try {
        await service.updateProduct(productUpdateDto);
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual(
          'Another Product already exist with the same config values',
        );
      }
    });
    it('should update product successfully', async () => {
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      const productUpdateDto = {
        price: '70,000',
        name: 'Infinix smart 7 plus',
        organizationId: product.organizationId,
        productCategoryId: product.categoryId,
        availableQuantity: 30,
        productId: product.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        newImageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        toDeleteProductImageIds: [product.images[0].id],
      };
      const updatedProduct = await service.updateProduct(productUpdateDto);
      expect(productUpdateDto.name).toEqual(updatedProduct.name);
      expect(updatedProduct.images.length).toEqual(3);
      const eventLogCountResult = await eventLogRepository.findAndCountAll();
      expect(eventLogCountResult).toBeDefined();
      expect(eventLogCountResult.count).toEqual(2);
    });
  });

  describe('deleteProduct', () => {
    it('should reject invalid product-id', async () => {
      let errorMsg;
      try {
        await service.deleteProduct('af23bfaa-66a2-47f5-9a8a-ffc2d525693b');
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Unrecognized Product ID.');
      }
    });

    it('should delete a product', async () => {
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      await service.deleteProduct(product.id);
      const productCountResult = await productRepository.findAndCountAll();
      expect(productCountResult.count).toEqual(0);
      const eventLogCountResult = await eventLogRepository.findAndCountAll();
      expect(eventLogCountResult).toBeDefined();
      expect(eventLogCountResult.count).toEqual(2);
    });
  });

  describe('getProductById', () => {
    it('should reject invalid product-id', async () => {
      let errorMsg;
      try {
        await service.getProductById('af23bfaa-66a2-47f5-9a8a-ffc2d525693b');
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Unrecognized Product ID.');
      }
    });

    it('should get product by product id', async () => {
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      const retrievedProduct = await service.getProductById(product.id);
      expect(retrievedProduct).toBeDefined();
      expect(retrievedProduct.name).toEqual(product.name);
    });
  });

  describe('listOrganizationProducts', () => {
    it('should get all organization products', async () => {
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      await service.createProduct(createProductDto);
      const organizationProducts = await service.listOrganizationProducts(
        organization.id,
      );
      expect(organizationProducts.length).toEqual(1);
    });
  });

  describe('createProductOption', () => {
    it('fails when an invalid product-id is supplied', async () => {
      let errorMsg;
      const createProductOptionDto = {
        productId: 'af23bfaa-66a2-47f5-9a8a-ffc2d525693b',
        name: 'Condition',
        optionValues: ['new', 'uk used'],
      };
      try {
        await service.createProductOption(createProductOptionDto);
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Unrecognized Product ID.');
      }
    });

    it('should create a product-option,produc-option-value and variants', async () => {
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      const createProductOptionDto = {
        productId: product.id,
        name: 'Condition',
        optionValues: ['new', 'uk used'],
      };
      const productWithOptionAndVariaints = await service.createProductOption(
        createProductOptionDto,
      );
      expect(productWithOptionAndVariaints.options.length).toEqual(1);
      expect(productWithOptionAndVariaints.options[0].name).toEqual(
        createProductOptionDto.name.toLowerCase(),
      );
      expect(
        productWithOptionAndVariaints.options[0].optionValues.length,
      ).toEqual(2);
      expect(productWithOptionAndVariaints.variants.length).toEqual(2);
    });

    it('should reject product-option name already existing', async () => {
      let errorMsg;
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      await userRespository.sequelizeInstance.close();
      await organizationRepository.sequelizeInstance.close();
      await productCategoryRepository.sequelizeInstance.close();
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      const createProductOptionDto = {
        productId: product.id,
        name: 'Condition',
        optionValues: ['new', 'uk used'],
      };
      await service.createProductOption(createProductOptionDto);
      try {
        await service.createProductOption(createProductOptionDto);
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Option Name already taken!');
      }
    });
  });

  describe('addProductOptionValues', () => {
    it('should fail when an invalid product-option-id is supplied', async () => {
      let errorMsg;
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      const createProductOptionDto = {
        productId: product.id,
        name: 'Condition',
        optionValues: ['new', 'uk used'],
      };
      const productWithOptionAndVariaints = await service.createProductOption(
        createProductOptionDto,
      );
      const addProductOptionValuesDto = {
        productOptionId: 'af23bfaa-66a2-47f5-9a8a-ffc2d525693b',
        names: ['fairly used', 'hand carry'],
      };
      try {
        await service.addProductOptionValues(addProductOptionValuesDto);
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Unrecognized product option!');
      }
    });

    it('should fail when an existing product-value name is provided in the input', async () => {
      let errorMsg;
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      const createProductOptionDto = {
        productId: product.id,
        name: 'Condition',
        optionValues: ['new', 'uk used'],
      };
      const productWithOptionAndVariaints = await service.createProductOption(
        createProductOptionDto,
      );
      const addProductOptionValuesDto = {
        productOptionId: productWithOptionAndVariaints.options[0].id,
        names: ['new', 'uk used'],
      };
      try {
        await service.addProductOptionValues(addProductOptionValuesDto);
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('At least one name is already taken!');
      }
    });

    it('should successfully adds new product-option-values', async () => {
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      const createProductOptionDto = {
        productId: product.id,
        name: 'Condition',
        optionValues: ['new', 'uk used'],
      };
      const productWithOptionAndVariaints = await service.createProductOption(
        createProductOptionDto,
      );
      const addProductOptionValuesDto = {
        productOptionId: productWithOptionAndVariaints.options[0].id,
        names: ['fairly used', 'hand carry'],
      };
      const updatedProduct = await service.addProductOptionValues(
        addProductOptionValuesDto,
      );
      expect(updatedProduct.options[0].optionValues.length).toEqual(4);
      expect(updatedProduct.variants.length).toEqual(4);
    });
  });

  describe('deleteProductOption', () => {
    it('should fail when an invalid product-option-id is supplied', async () => {
      let errorMsg;
      try {
        await service.deleteProductOption(
          'af23bfaa-66a2-47f5-9a8a-ffc2d525693b',
        );
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Unrecognized product option!');
      }
    });

    it('should successfully delete a product with only one product-option', async () => {
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      const createProductOptionDto = {
        productId: product.id,
        name: 'Condition',
        optionValues: ['new', 'uk used'],
      };
      const productWithOptionAndVariaints = await service.createProductOption(
        createProductOptionDto,
      );
      const updatedProduct = await service.deleteProductOption(
        productWithOptionAndVariaints.options[0].id,
      );
      expect(updatedProduct.options.length).toEqual(0);
      expect(updatedProduct.variants.length).toEqual(0);
    });
  });

  describe('deleteProductOptionValue', () => {
    it('should fails when an invalid product-option-value-id is supplied', async () => {
      let errorMsg;
      try {
        await service.deleteProductOptionValue(
          'af23bfaa-66a2-47f5-9a8a-ffc2d525693b',
        );
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Unrecognized product option value!');
      }
    });

    it('should successfully delete a product-option-value', async () => {
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      const createProductOptionDto = {
        productId: product.id,
        name: 'Condition',
        optionValues: ['new', 'uk used'],
      };
      const productWithOptionAndVariaints = await service.createProductOption(
        createProductOptionDto,
      );
      const updatedProduct = await service.deleteProductOptionValue(
        productWithOptionAndVariaints.options[0].optionValues[0].id,
      );
      expect(updatedProduct.options[0].optionValues.length).toEqual(1);
    });
  });

  describe('updateProductVariant', () => {
    it('should fail when an invalid product-variant-id is supplied', async () => {
      let errorMsg;
      const updateProductVariantDto = {
        productVariantId: 'af23bfaa-66a2-47f5-9a8a-ffc2d525693b',
        imageUrl: 'https://image-pixel-230x230.com',
        status: Product_Variant_Status.ACTIVE_PRODUCT_VARIANT_STATUS,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        availableQuantity: 12,
        minimumOrder: 1,
        maximumOrder: 2,
        price: '65,000',
        displayOnShop: true,
      };
      try {
        await service.updateProductVariant(updateProductVariantDto);
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Unrecognised product variant!');
      }
    });

    it('should successfully update a product-variant', async () => {
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      const createProductOptionDto = {
        productId: product.id,
        name: 'Condition',
        optionValues: ['new', 'uk used'],
      };
      const productWithOptionAndVariaints = await service.createProductOption(
        createProductOptionDto,
      );
      const updateProductVariantDto = {
        productVariantId: productWithOptionAndVariaints.variants[0].id,
        imageUrl: 'https://image-pixel-230x230.com',
        status: Product_Variant_Status.ACTIVE_PRODUCT_VARIANT_STATUS,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        availableQuantity: 12,
        minimumOrder: 1,
        maximumOrder: 2,
        price: '65,000',
        displayOnShop: true,
      };
      const upadteProductVariant = await service.updateProductVariant(
        updateProductVariantDto,
      );
      expect(upadteProductVariant).toBeDefined();
      expect(upadteProductVariant.availableQuantity).toEqual(
        updateProductVariantDto.availableQuantity,
      );
      expect(upadteProductVariant.price).toEqual(updateProductVariantDto.price);
      expect(upadteProductVariant.id).toEqual(
        updateProductVariantDto.productVariantId,
      );
    });
  });

  describe('updateProductOption', () => {
    it('should fail when an invalid product-option-id is supplied', async () => {
      let errorMsg;
      const updateProductOptionDto = {
        productOptionId: 'af23bfaa-66a2-47f5-9a8a-ffc2d525693b',
        name: 'State',
      };
      try {
        await service.updateProductOption(updateProductOptionDto);
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Unrecognized product option!');
      }
    });

    it('should successfully update a product-option', async () => {
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      const createProductOptionDto = {
        productId: product.id,
        name: 'Condition',
        optionValues: ['new', 'uk used'],
      };
      const productWithOptionAndVariaints = await service.createProductOption(
        createProductOptionDto,
      );
      const updateProductOptionDto = {
        productOptionId: productWithOptionAndVariaints.options[0].id,
        name: 'State',
      };
      const updatedProductOption = await service.updateProductOption(
        updateProductOptionDto,
      );
      expect(updatedProductOption.name).toEqual(
        updateProductOptionDto.name.toLowerCase(),
      );
      expect(updatedProductOption.id).toEqual(
        updateProductOptionDto.productOptionId,
      );
    });
  });

  describe('updateProductOptionValue', () => {
    it('should fail when an invalid product-option-value-id is supplied', async () => {
      let errorMsg;
      const productionOptionValueDto = {
        productOptionValueId: 'af23bfaa-66a2-47f5-9a8a-ffc2d525693b',
        name: 'tire rubber',
      };
      try {
        await service.updateProductOptionValue(productionOptionValueDto);
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Unrecognized product option value!');
      }
    });

    it('should successfully update a product-option-value', async () => {
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      const createProductOptionDto = {
        productId: product.id,
        name: 'Condition',
        optionValues: ['new', 'uk used'],
      };
      const productWithOptionAndVariaints = await service.createProductOption(
        createProductOptionDto,
      );
      const productionOptionValueDto = {
        productOptionValueId:
          productWithOptionAndVariaints.options[0].optionValues[0].id,
        name: 'tire rubber',
      };
      const updatedProductOptionValue = await service.updateProductOptionValue(
        productionOptionValueDto,
      );
      expect(updatedProductOptionValue.id).toEqual(
        productionOptionValueDto.productOptionValueId,
      );
      expect(updatedProductOptionValue.name).toEqual(
        productionOptionValueDto.name,
      );
    });
  });

  describe('updateProductDeliveryStatus', () => {
    it('should fail when invalid product-id is supplied', async () => {
      let errorMsg;
      const updateProductDeliveryStatusDto = {
        productId: 'af23bfaa-66a2-47f5-9a8a-ffc2d525693b',
        delivered: true,
      };
      try {
        await service.updateProductDeliveryStatus(
          updateProductDeliveryStatusDto,
        );
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Unrecognized product!!!');
      }
    });

    it('should fail when invalid product-variant-id is supplied', async () => {
      let errorMsg;
      const updateProductDeliveryStatusDto = {
        productVariantId: 'af23bfaa-66a2-47f5-9a8a-ffc2d525693b',
        delivered: true,
      };
      try {
        await service.updateProductDeliveryStatus(
          updateProductDeliveryStatusDto,
        );
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        expect(errorMsg).toEqual('Unrecognized product variant!!!');
      }
    });

    it('should successfully update product delivery status', async () => {
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      const updateProductDeliveryStatusDto = {
        productId: product.id,
        delivered: true,
      };
      await service.updateProductDeliveryStatus(updateProductDeliveryStatusDto);
      const founProduct = await productRepository.findByPk(product.id);
      expect(founProduct).toBeDefined();
      expect(founProduct?.delivered).toEqual(true);
    });

    it('should successfully update product-variant delivery status', async () => {
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      const createProductOptionDto = {
        productId: product.id,
        name: 'Condition',
        optionValues: ['new', 'uk used'],
      };
      const productWithOptionAndVariaints = await service.createProductOption(
        createProductOptionDto,
      );
      const updateProductDeliveryStatusDto = {
        productVariantId: productWithOptionAndVariaints.variants[0].id,
        delivered: true,
      };
      await service.updateProductDeliveryStatus(updateProductDeliveryStatusDto);
      const updatedProductVariant = await productVariantRepository.findByPk(
        updateProductDeliveryStatusDto.productVariantId,
      );
      expect(updatedProductVariant).toBeDefined();
      expect(updatedProductVariant?.delivered).toEqual(true);
    });
  });

  describe('getProductVariants', () => {
    it('should successfully retrieve all variants of a product', async () => {
      const createUserDto = {
        firstName: 'Kingsley',
        lastName: 'Emeka',
        isActive: true,
        password: 'password',
      };
      const user = await userRespository.create({ ...createUserDto });
      const createOrganizationDto = {
        name: 'KingsTech',
        size: 'Medium',
        website: 'https://kingstech.com',
        ownerId: user.id,
      };
      const organization = await organizationRepository.create({
        ...createOrganizationDto,
      });
      const productCategoryDto = { name: 'Phones' };
      const productCategory = await productCategoryRepository.create({
        ...productCategoryDto,
      });
      const createProductDto = {
        price: '70,000',
        name: 'Infinix smart 7',
        organizationId: organization.id,
        productCategoryId: productCategory.id,
        type: Product_Type.SELLING_PRODUCT_TYPE,
        inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
        imageUrls: [
          'https://image-pixel-230x230.com',
          'https://image-pixel-230x230.com',
        ],
        displayOnShop: true,
      };
      const product = await service.createProduct(createProductDto);
      const createProductOptionDto = {
        productId: product.id,
        name: 'Condition',
        optionValues: ['new', 'uk used'],
      };
      await service.createProductOption(createProductOptionDto);
      const productVariants = await service.getProductVariants(product.id);
      expect(productVariants.length).toEqual(2);
    });
  });

  describe('uploadProductImage', () => {
    it('should upload product image and return URL', async () => {
      const streamContent = 'Mock file content for stream';
      const stream = new Readable();
      const file: Express.Multer.File = {
        originalname: 'test.jpg',
        mimetype: 'image/jpeg',
        path: '/path/to/test.jpg',
        filename: 'test.jpg',
        size: 1024,
        destination: './upload',
        buffer: Buffer.from('file content'),
        fieldname: 'file',
        encoding: 'image/jpeg',
        stream,
      };
      const uploadProductImageDto: UploadProductImageDto = { file };
      const spy = jest.spyOn(mockSupabaseFileUploadService, 'uploadFile');
      const productImageUploadResponse = await service.uploadProductImage(
        uploadProductImageDto,
      );
      expect(productImageUploadResponse.url).toEqual(
        'https://mock-image-215x215.com',
      );
      const fileExtension = extname(uploadProductImageDto.file.originalname);
      expect(spy).toHaveBeenCalledWith({
        bucketName: PRODUCT_IMAGES_BUCKET_NAME,
        contentType: uploadProductImageDto.file.mimetype,
        fileExtension: fileExtension,
        filePath: uploadProductImageDto.file.path,
        storagePath: PRODUCT_IMAGES_STORAGE_PATH,
      });
    });
  });
});
