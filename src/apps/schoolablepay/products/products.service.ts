import { ProductService } from 'src/domain/product/product.service';
import {
  AttachSchoolProductDto,
  CreateSchoolablePayProduct,
} from './dtos/index.dto';
import ProductModel from 'src/core/database/models/product.model';
import { AppInputException } from 'src/core/exceptions';
import { IGetQueries, PaginationService } from 'src/core/utils/pagination';
import { UpdateProductDto } from 'src/domain/product/dto/product.dto';
import ProductVariantModel from 'src/core/database/models/product-variant.model';
import OrganizationModel from 'src/core/database/models/organization.model';
import ProductImageModel from 'src/core/database/models/product-image.model';
import ProductOptionModel from 'src/core/database/models/product-option.model';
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
import { SchoolablePaySchoolRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-schools.repo';
import SchoolablePaySchoolModel from 'src/core/database/models/schoolablepay-schools.model';
import { SchoolablePayProductsRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-products.repo';
import ProductCategoryModel from 'src/core/database/models/product-category.model';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import { SchoolablePayProductDiscountRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-products-discount.repo';
import { SchoolablePayTermRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-terms.repo';
import { SchoolablePayGroupsRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-groups.repo';
import { SchoolablePayClassroomsRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-classrooms.repo';

export class SchoolablePayProductService extends ProductService {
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
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_PRODUCTS)
    private readonly schoolableProductRepository: SchoolablePayProductsRepository,
    private readonly productPaginationService: PaginationService<ProductModel>,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SCHOOLS)
    private readonly schoolRepo: SchoolablePaySchoolRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_PRODUCTS_DISCOUNT)
    private readonly schoolProductDiscountRepo: SchoolablePayProductDiscountRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_TERMS)
    private readonly schoolTermRepo: SchoolablePayTermRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_GROUPS)
    private readonly schoolGroupRepo: SchoolablePayGroupsRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_CLASSROOMS)
    private readonly classroomRepo: SchoolablePayClassroomsRepository,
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

  async createSchoolProduct(
    createSchoolableProduct: CreateSchoolablePayProduct,
    schoolId: string,
  ) {
    const school = await this.schoolRepo.findOne({
      where: {
        id: schoolId,
        isDeleted: false,
      },
    });
    if (!school) throw new AppInputException('School does not exists.');
    const organization = await this.organizationRepository.findByPk(
      school.orgId,
    );

    if (!organization) {
      throw new AppInputException('Organization not found');
    }
    let productCategory: any = null;
    if (createSchoolableProduct.categoryId) {
      productCategory = await this.productCategoryRepository.findByPk(
        createSchoolableProduct.categoryId,
      );
    } else {
      const category = await this.getOrCreateSchoolProductCategory(school);
      if (category) {
        productCategory = await this.productCategoryRepository.findByPk(
          category.id,
        );
      }
    }
    if (!productCategory) {
      throw new AppInputException('Product Category not found');
    }
    let product = await this.productRepository.create({
      ...createSchoolableProduct,
      organizationId: organization.id,
      status: Product_Status.ACTIVE_PRODUCT_STATUS,
      availableQuantity: 0,
      delivered: false,
      isPhysicalProduct: false,
      categoryId: productCategory.id,
    });

    createSchoolableProduct.imageUrls.forEach(async (imageUrl) => {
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
    await this.schoolableProductRepository.create({
      productId: product.id,
      organizationId: organization.id,
      schoolId: school.id,
    });
    return product;
  }

  async getOrCreateSchoolProductCategory(
    school: SchoolablePaySchoolModel,
  ): Promise<ProductCategoryModel | undefined> {
    try {
      const name = `${school.schoolType} School Category`.toUpperCase();
      const category = await this.productCategoryRepository.findOne({
        where: {
          name,
        },
      });
      if (!category) {
        return await this.productCategoryRepository.create({
          name,
        });
      }
      return category;
    } catch (e) {
      console.log(e);
      return undefined;
    }
  }

  async getSchoolProducts(schoolId: string, queryInput: HttpFullQuery) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exits.');
    if (queryInput.filterWithJoin) {
      return await this.productRepository
        .query({
          filter: {
            organizationId: school?.orgId,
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
      return await this.productRepository
        .query({
          filter: {
            organizationId: school?.orgId,
            deletedAt: null,
            ...queryInput.filter,
          },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .execute();
    }
    // const products = await this.productPaginationService.paginate({
    //   model: ProductModel,
    //   where: { organizationId: school?.orgId },
    //   pagination,
    //   include: [
    //     { model: ProductImageModel },
    //     { model: ProductVariantModel },
    //     { model: ProductOptionModel },
    //     { model: OrganizationModel },
    //   ],
    // });
  }

  async updateProduct(
    updateProductDto: UpdateProductDto,
  ): Promise<ProductModel> {
    let organizationId;
    if (updateProductDto.organizationId) {
      const org = await this.schoolRepo.findOne({
        where: {
          orgId: updateProductDto.organizationId,
        },
      });
      if (!org)
        throw new AppInputException('Organization does not belong to a school');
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
    if (organizationId && organizationId !== product.organization.id) {
      const organization = await this.organizationRepository.findByPk(
        organizationId,
      );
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
    return product;
  }

  async deleteSchoolProduct(productId: string) {
    await this.schoolableProductRepository.destroy({
      where: {
        productId,
      },
    });
  }

  async attachProduct(params: AttachSchoolProductDto, schoolId: string) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists.');
    const product = await this.productRepository.findOne({
      where: {
        id: params.productId,
        organizationId: school.orgId,
      },
    });
    if (!product)
      throw new AppInputException('Product does not exists for this school.');
    if (product.status != Product_Status.ACTIVE_PRODUCT_STATUS)
      throw new AppInputException('Product not active.');

    if (params.variantId) {
      const productVariant = await this.productVariantRepository.findByPk(params.variantId);
      if (!productVariant) throw new AppInputException('Invalid product variant');
    }

    const attachProduct = async (term: any) => {
      const payload: any = {
        schoolId: school.id,
        termId: term.id,
        productId: product.id,
        discountApplied: false,
      };
      if (params.groupId) payload.groupId = params.groupId;
      if (params.classroomId) payload.classroomId = params.classroomId;
      if (params.variantId) payload.variantId = params.variantId;

      if (!params.groupId && !params.classroomId)
        throw new AppInputException('GroupId or ClassroomId missing.');

      // verify group
      if (params.groupId) {
        const group = await this.schoolGroupRepo.findOne({
          where: {
            id: params.groupId,
            schoolId: school.id,
            isDeleted: false,
          },
        });
        if (!group)
          throw new AppInputException('School group does not exists.');
        payload.type = 'group';
      }

      // verify classroom
      if (params.classroomId) {
        const classroom = await this.classroomRepo.findOne({
          where: {
            id: params.classroomId,
            schoolId: school.id,
          },
        });
        if (!classroom)
          throw new AppInputException('School classroom does not exists.');
        payload.type = 'classroom';
      }

      const attachment = await this.schoolProductDiscountRepo.findOne({
        where: payload,
      });
      if (attachment)
        throw new AppInputException(
          'Product attachment already exists with the same record.',
        );
      const response = await this.schoolProductDiscountRepo.create(payload);
      return response;
    };

    const responses: any = [];
    // validate terms
    if (params.termId) {
      for (const termId of params.termId) {
        const term = await this.schoolTermRepo.findOne({
          where: {
            id: termId,
            schoolId: school.id,
          },
        });
        if (!term)
          throw new AppInputException('Term does not exists for this school');
        const response = await attachProduct(term);
        responses.push(response);
      }
    }

    return responses;
  }

  async removeProductAttachment(attachmentId: string, schoolId: string) {
    const attachment = await this.schoolProductDiscountRepo.findOne({
      where: {
        id: attachmentId,
        schoolId,
      },
    });
    if (!attachment)
      throw new AppInputException('Product attachment does not exists.');
    if (attachment.productId == null)
      throw new AppInputException(
        'Cannot delete attached discount through this endpoint',
      );
    await this.schoolProductDiscountRepo.destroy({
      where: {
        id: attachmentId,
      },
    });
    return attachment;
  }
}
