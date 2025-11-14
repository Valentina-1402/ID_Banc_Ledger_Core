import { RevstackAppProductRepository } from 'src/core/database/repositories/revstack/revstack-app-product.repo';
import { ProductService } from 'src/domain/product/product.service';
import {
  CreateRevstackProduct,
  CreateRevstackProductOptionDto,
  UpdateRevstackProductOptionDto,
} from './dtos/index.dto';
import ProductModel from 'src/core/database/models/product.model';
import { AppInputException } from 'src/core/exceptions';
import { RevstackOrganizationService } from '../organization/organization.service';
import { RevstackUserService } from '../user/user.service';
import { IGetQueries, PaginationService } from 'src/core/utils/pagination';
import {
  UpdateProductDto,
  UpdateProductOrderDto,
} from 'src/domain/product/dto/product.dto';
import ProductVariantModel from 'src/core/database/models/product-variant.model';
import OrganizationModel from 'src/core/database/models/organization.model';
import ProductImageModel from 'src/core/database/models/product-image.model';
import ProductOptionModel from 'src/core/database/models/product-option.model';
import ProductOptionValueModel from 'src/core/database/models/product-option-value.model';
import { Inject } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { ProductCategoryRepository } from 'src/core/database/repositories/product-category.repo';
import { ProductImageRepository } from 'src/core/database/repositories/product-image.repo';
import { ProductOptionValueRepository } from 'src/core/database/repositories/product-option-value.repo';
import { ProductOptionRepository } from 'src/core/database/repositories/product-option.repo';
import { ProductVariantRepository } from 'src/core/database/repositories/product-variant.repo';
import { ProductRepository } from 'src/core/database/repositories/product.repo';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import { SvixIntegrationEventBusService } from 'src/domain/notification/event/svix/svix-integration-event-bus.service';
import {
  Product_Inventory_Type,
  Product_Status,
  Product_Type,
} from 'src/core/types/enums/product.enums';
import { ProductCreatedEvent } from 'src/core/events/product-created-event';
import { Op } from 'sequelize';
import { ProductUpdatedEvent } from 'src/core/events/product-updated-event';
import RevstackAppOrdersRepository from 'src/core/database/repositories/revstack/revstack-app-orders.repo';
import RevstackAppOrdersModel from 'src/core/database/models/revstack-app-orders.model';
import InvoiceItemsModel from 'src/core/database/models/invoice-items.model';
import RevstackCustomerModel from 'src/core/database/models/revstack-app-customer.model';
import UserModel from 'src/core/database/models/user.model';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import { InvoiceItemService } from 'src/domain/invoice/services/invoice-item.service';

export class RevstackProductService extends ProductService {
  constructor(
    @Inject(APP_REPOSITORIES.PRODUCTS)
    protected readonly productRepository: ProductRepository,
    @Inject(APP_REPOSITORIES.PRODUCT_CATEGORY)
    protected readonly productCategoryRepository: ProductCategoryRepository,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    protected readonly organizationRepository: OrganizationRepository,
    @Inject(APP_REPOSITORIES.PRODUCT_IMAGE)
    protected readonly productImageRepository: ProductImageRepository,
    @Inject(APP_REPOSITORIES.PRODUCT_VARIANTS)
    protected readonly productVariantRepository: ProductVariantRepository,
    @Inject(APP_REPOSITORIES.PRODUCT_OPTIONS)
    protected readonly productOptionRepository: ProductOptionRepository,
    @Inject(APP_REPOSITORIES.PRODUCT_OPTION_VALUES)
    protected readonly productOptionValueRepository: ProductOptionValueRepository,
    protected readonly svixEventBusServcie: SvixIntegrationEventBusService,
    protected readonly supabaseFileUploadService: SupabaseFileUploadService,
    private readonly revstackOrganization: RevstackOrganizationService,
    private readonly revstackUserService: RevstackUserService,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_PRODUCT)
    private readonly revstackProductRepository: RevstackAppProductRepository,
    private readonly productPaginationService: PaginationService<ProductModel>,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_ORDERS)
    private readonly orderRepo: RevstackAppOrdersRepository,
    private readonly orderPaginationService: PaginationService<RevstackAppOrdersModel>,
    private readonly invoiceItemService: InvoiceItemService,
  ) {
    super(
      productRepository,
      productCategoryRepository,
      organizationRepository,
      productImageRepository,
      productVariantRepository,
      productOptionRepository,
      productOptionValueRepository,
      svixEventBusServcie,
      supabaseFileUploadService,
    );
  }

  async createProduct(
    createRevstackProduct: CreateRevstackProduct,
  ): Promise<ProductModel> {
    const organization = await this.findRevstackOrgById(
      createRevstackProduct.organizationId,
    );

    if (!organization) {
      throw new AppInputException('Organization not found');
    }
    const productCategory = await this.productCategoryRepository.findByPk(
      createRevstackProduct.productCategoryId,
    );
    if (!productCategory) {
      throw new AppInputException('Product Category not found');
    }
    let product = await this.productRepository.create({
      ...createRevstackProduct,
      status: Product_Status.ACTIVE_PRODUCT_STATUS,
      availableQuantity: 0,
      delivered: false,
      isPhysicalProduct: false,
      categoryId: createRevstackProduct.productCategoryId,
    });

    createRevstackProduct.imageUrls.forEach(async (imageUrl) => {
      await this.productImageRepository.create({
        url: imageUrl,
        productId: product.id,
      });
    });
    const event = new ProductCreatedEvent({
      productId: product.id,
      productCategoryId: productCategory.id,
      organizationId: organization.id,
      name: product.name,
      type: product.type as Product_Type,
      price: product.price,
      availableQuantity: product.availableQuantity,
      status: product.status as Product_Status,
      inventoryType: product.inventoryType as Product_Inventory_Type,
      createdAt: product.createdAt,
    });
    await this.svixEventBusServcie.publish(event);
    product = await product.reload({ include: [ProductImageModel] });
    await this.revstackProductRepository.create({
      ...createRevstackProduct,
      productId: product.id,
      organizationId: organization.id,
      revstackOrganizationId: createRevstackProduct.organizationId,
      vendorId: createRevstackProduct.vendorId,
    });
    return product;
  }

  async getRevstackOrganizationProducts(
    organizationId: string,
    queryInput: HttpFullQuery | any = {},
  ) {
    const conditions: any = {};
    conditions.deletedAt = null;
    if (organizationId) {
      conditions.organizationId = organizationId;
    }
    let response: any = {};
    if (queryInput.filterWithJoin) {
      response = await this.productRepository
        .revstackQuery({
          filter: {
            ...conditions,
            ...queryInput.filterWithJoin.filter,
          },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .join(queryInput.filterWithJoin)
        .execute();
    } else {
      response = await this.productRepository
        .revstackQuery({
          filter: { ...conditions, ...queryInput.filter },
          pageNumber: queryInput.pageNumber ?? 1,
          pageSize: queryInput.pageSize ?? 100,
          order: queryInput.order ?? 'NEWEST_FIRST',
        })
        .execute();
    }

    if (response.vector > 0) {
      response.list = await Promise.all(
        response.list.map(async (row: any) => {
          const product = row;
          if (!product.data.organization) {
            product.data.organization =
              await this.revstackOrganization.findRevstackOrgById(
                product.data.organizationId,
              );
          }
          product.data.images = await this.productImageRepository.findAll({
            where: { productId: product.data.id },
          });
          product.data.productCategory =
            await this.productCategoryRepository.findOne({
              where: { id: product.data.categoryId },
            });
          product.data.images = await this.productImageRepository.findAll({
            where: { productId: product.data.id },
          });
          product.data.variants = await this.productVariantRepository.findAll({
            where: { productId: product.data.id },
          });
          product.data.options = await this.productOptionRepository.findAll({
            where: { productId: product.data.id },
            include: [ProductOptionValueModel],
          });
          return product;
        }),
      );
    }
    return response;
  }

  async updateProduct(
    updateProductDto: UpdateProductDto,
  ): Promise<ProductModel> {
    try {
      let organizationId;
      if (updateProductDto.organizationId) {
        const org = await this.findRevstackOrgById(
          updateProductDto.organizationId,
        );
        organizationId = org.id;
      }
      const product = await this.productRepository.findByPk(
        updateProductDto.productId,
        {
          include: [
            ProductImageModel,
            ProductVariantModel,
            ProductOptionModel,
            OrganizationModel,
          ],
        },
      );
      if (!product) {
        throw new AppInputException('Unrecognized Product ID.');
      }
      if (organizationId && organizationId !== product?.organization?.id) {
        const organization =
          await this.revstackOrganization.findRevstackOrgById(organizationId);
        if (!organization) {
          throw new AppInputException('Unrecognized Organization ID');
        }
      }

      if (updateProductDto.name) {
        const productAlreadyExist = await this.productRepository.findOne({
          where: {
            organizationId: product.organizationId,
            name: updateProductDto.name,
            id: {
              [Op.ne]: updateProductDto.productId,
            },
          },
        });
        if (productAlreadyExist) {
          throw new AppInputException(
            'Another Product already exist with the same config values',
          );
        }
      }

      if (updateProductDto.productCategoryId) {
        const productCategory = await this.productCategoryRepository.findByPk(
          updateProductDto.productCategoryId,
        );
        if (!productCategory) {
          throw new AppInputException('Unrecognized Product Category ID!');
        }
      }
      if (
        updateProductDto.newImageUrls &&
        updateProductDto.newImageUrls.length > 0
      ) {
        await Promise.all(
          updateProductDto.newImageUrls.map(async (imageUrl) => {
            return await this.productImageRepository.create({
              url: imageUrl,
              productId: product.id,
            });
          }),
        );
      }

      if (
        updateProductDto.toDeleteProductImageIds &&
        updateProductDto.toDeleteProductImageIds.length > 0
      ) {
        const productImages = await this.productImageRepository.findAll({
          where: {
            id: { [Op.in]: updateProductDto.toDeleteProductImageIds },
            productId: product.id,
          },
        });
        await Promise.all(
          productImages.map(async (productImage) => {
            return await productImage.destroy();
          }),
        );
      }

      if (
        product.inventoryType ===
          Product_Inventory_Type.UNLIMITED_PRODUCT_INVENTORY_TYPE &&
        updateProductDto.availableQuantity
      ) {
        throw new AppInputException(
          'Quantity can only be updated for Products with Limited Inventory!',
        );
      }
      await product.update({
        ...updateProductDto,
        organizationId: organizationId || product.organizationId,
        categoryId: updateProductDto.productCategoryId,
      });
      const event = new ProductUpdatedEvent({
        productId: product.id,
        productCategoryId: product.categoryId,
        organizationId: product.organizationId,
        name: product.name,
        type: product.type as Product_Type,
        price: product.price,
        availableQuantity: product.availableQuantity,
        status: product.status as Product_Status,
        inventoryType: product.inventoryType as Product_Inventory_Type,
        updatedAt: product.updatedAt,
      });
      await this.svixEventBusServcie.publish(event);
      await product.reload({
        include: [
          ProductImageModel,
          ProductVariantModel,
          ProductOptionModel,
          OrganizationModel,
        ],
      });
      if (!product.dataValues.organization) {
        product.dataValues.organization =
          await this.revstackOrganization.findRevstackOrgById(
            product.organizationId,
          );
      }
      return product;
    } catch (error) {
      throw new AppInputException(error.message);
    }
  }

  private async findRevstackOrgById(organizationId: string) {
    const organization = await this.revstackOrganization.findRevstackOrgById(
      organizationId,
    );
    if (!organization)
      throw new AppInputException('Organization does not exist');
    return organization;
  }

  private async findUserRevstackId(userId: string) {
    const user = await this.revstackUserService.findUserByRevstackUserId(
      userId,
    );
    if (!user) throw new AppInputException('User does not exist');
    return user;
  }

  async findProductOrders(
    organizationId: string,
    productId: string,
    queryInput: HttpFullQuery,
  ) {
    let revstackOrders;
    if (queryInput.filterWithJoin) {
      revstackOrders = await this.orderRepo
        .query({
          filter: {
            organizationId,
            productId,
            deletedAt: null,
            ...queryInput.filterWithJoin.filter,
          },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .join(queryInput.filterWithJoin)
        .execute();
    } else {
      revstackOrders = await this.orderRepo
        .query({
          filter: {
            organizationId,
            productId,
            deletedAt: null,
            ...queryInput.filter,
          },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .execute();
    }
    if (revstackOrders.vector > 0) {
      revstackOrders.list = await Promise.all(
        revstackOrders.list.map(async (row: any) => {
          const order = row;
          let customer: any =
            await this.revstackUserService.findUserByRevstackUserId(
              order.data.customerId,
            );
          if (!customer) {
            customer = await this.revstackOrganization.findRevstackOrgById(
              order.customerId,
            );
          }
          const product = await this.productRepository.findByPk(
            order.data.productId,
          );

          order.data.product = product;
          order.data.customer = customer;
          return order;
        }),
      );
    }
    return revstackOrders;
  }

  async findAllProductOrders(
    organizationId: string,
    productId: string,
    pagination: IGetQueries,
  ) {
    const orders = await this.orderPaginationService.paginate({
      model: RevstackAppOrdersModel,
      where: { organizationId, productId },
      pagination,
      include: [
        { model: ProductModel },
        { model: InvoiceItemsModel },
        { model: RevstackCustomerModel, include: [UserModel] },
      ],
    });
    return orders;
  }

  async findProductOrder(
    organizationId: string,
    productId: string,
    orderId: string,
  ) {
    const order = await this.orderRepo.findOne({
      where: { id: orderId, productId, organizationId },
      include: [
        { model: ProductModel },
        { model: InvoiceItemsModel },
        { model: RevstackCustomerModel, include: [UserModel] },
      ],
    });
    if (!order) throw new AppInputException('Order does not exist');
    let customer: any = await this.revstackUserService.findUserByRevstackUserId(
      order.customerId,
    );
    if (!customer) {
      customer = await this.revstackOrganization.findRevstackOrgById(
        order.customerId,
      );
    }
    return { ...order.dataValues, customer };
  }

  async updateProductOrder(
    orderId: string,
    productId: string,
    organizationId: string,
    updateProductOrderDto: UpdateProductOrderDto,
  ) {
    const order = await this.orderRepo.findOne({
      where: {
        organizationId: organizationId,
        id: orderId,
        productId,
      },
    });
    if (!order) throw new AppInputException('Order does not exist');
    const newOrder = await order.update({
      ...updateProductOrderDto,
    });
    return newOrder;
  }
}
