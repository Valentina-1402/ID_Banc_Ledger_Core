import { AppInputException } from 'src/core/exceptions';
import { AdminProductService } from './admin.product.service';
import { INestApplication } from '@nestjs/common';
import { IntegrationTestService } from 'src/core/testing/integration-test.service';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseModule } from 'src/core/database/database.module';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { ProductCategoryRepository } from 'src/core/database/repositories/product-category.repo';
import { ProductRepository } from 'src/core/database/repositories/product.repo';
import {
    Product_Inventory_Type,
    Product_Status,
    Product_Type,
} from 'src/core/types/enums/product.enums';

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

describe('AdminProductService', () => {
    let service: AdminProductService;
    let app: INestApplication;
    const integrationTestService = new IntegrationTestService();
    let userRespository: UserRepository;
    let organizationRepository: OrganizationRepository;
    let productCategoryRepository: ProductCategoryRepository;
    let productRepository: ProductRepository;

    beforeAll(async () => {
        await integrationTestService.initialize();

        const module: TestingModule = await Test.createTestingModule({
            imports: [DatabaseModule],
            providers: [AdminProductService],
        }).compile();

        app = module.createNestApplication();
        service = app.get<AdminProductService>(AdminProductService);
        userRespository = new UserRepository();
        organizationRepository = new OrganizationRepository();
        productCategoryRepository = new ProductCategoryRepository();
        productRepository = new ProductRepository();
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

    describe('listProducts', () => {
        it('should successfully list all products', async () => {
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
            await productRepository.create({
                ...createProductDto,
                status: Product_Status.ACTIVE_PRODUCT_STATUS,
                availableQuantity: 0,
                delivered: false,
                isPhysicalProduct: false,
                categoryId: createProductDto.productCategoryId,
            });
            const products = await service.listProducts();
            expect(products.length).toEqual(1);
        });
    });

    describe('getProductById', () => {
        it('should successfully get a product with the product id', async () => {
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
            const product = await productRepository.create({
                ...createProductDto,
                status: Product_Status.ACTIVE_PRODUCT_STATUS,
                availableQuantity: 0,
                delivered: false,
                isPhysicalProduct: false,
                categoryId: createProductDto.productCategoryId,
            });
            const foundProduct = await service.getProductById(product.id);
            expect(foundProduct).toBeDefined();
            expect(foundProduct.id).toEqual(product.id);
        });
    });

    describe('listOrganizationProducts', () => {
        it('should successfully retrieve an organization products with the organization id', async () => {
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
            await productRepository.create({
                ...createProductDto,
                status: Product_Status.ACTIVE_PRODUCT_STATUS,
                availableQuantity: 0,
                delivered: false,
                isPhysicalProduct: false,
                categoryId: createProductDto.productCategoryId,
            });
            const organizationProducts = await service.listOrganizationProducts(
                organization.id,
            );
            expect(organizationProducts.length).toEqual(1);
        });
    });
});
