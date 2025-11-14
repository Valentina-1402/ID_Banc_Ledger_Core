/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable } from '@nestjs/common';
import {
  APP_REPOSITORIES,
  PRODUCT_IMAGES_BUCKET_NAME,
  PRODUCT_IMAGES_STORAGE_PATH,
} from 'src/core/constants';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { ProductCategoryRepository } from 'src/core/database/repositories/product-category.repo';
import { ProductRepository } from 'src/core/database/repositories/product.repo';
import {
  CreateProductDto,
  UpdateProductDeliveryStatus,
  UpdateProductDto,
  UploadProductImageDto,
} from './dto/product.dto';
import { AppInputException } from 'src/core/exceptions';
import { ProductImageRepository } from 'src/core/database/repositories/product-image.repo';
import { ProductVariantRepository } from 'src/core/database/repositories/product-variant.repo';
import { ProductOptionRepository } from 'src/core/database/repositories/product-option.repo';
import { ProductCreatedEvent } from 'src/core/events/product-created-event';
import {
  Product_Inventory_Type,
  Product_Status,
  Product_Type,
  Product_Variant_Status,
} from 'src/core/types/enums/product.enums';
import { SvixIntegrationEventBusService } from '../notification/event/svix/svix-integration-event-bus.service';
import ProductImageModel from 'src/core/database/models/product-image.model';
import ProductVariantModel from 'src/core/database/models/product-variant.model';
import ProductOptionModel from 'src/core/database/models/product-option.model';
import OrganizationModel from 'src/core/database/models/organization.model';
import ProductModel from 'src/core/database/models/product.model';
import { ProductDeletedEvent } from 'src/core/events/product-deleted-event';
import { Op } from 'sequelize';
import { ProductUpdatedEvent } from 'src/core/events/product-updated-event';
import {
  AddProductOptionValuesDto,
  CreateProductOptionDto,
  UpdateProductOptionDto,
  UpdateProductOptionValueDto,
} from './dto/product-option.dto';
import { ArrayUtil } from 'src/core/utils/array-utils';
import { ProductOptionValueRepository } from 'src/core/database/repositories/product-option-value.repo';
import ProductOptionValueModel from 'src/core/database/models/product-option-value.model';
import { UpdateProductVariantDto } from './dto/product-variant.dto';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import { ProductImageUploadResponse } from 'src/core/http/responses/models/product-image-upload.response';
import { extname } from 'path';

@Injectable()
export class ProductService {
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
  ) {}

  async createProduct(
    createProductDto: CreateProductDto,
  ): Promise<ProductModel> {
    const organization = await this.organizationRepository.findByPk(
      createProductDto.organizationId,
    );
    if (!organization) {
      throw new AppInputException('Organization not found');
    }
    const productCategory = await this.productCategoryRepository.findByPk(
      createProductDto.productCategoryId,
    );
    if (!productCategory) {
      throw new AppInputException('Product Category not found');
    }
    let product = await this.productRepository.create({
      ...createProductDto,
      status: Product_Status.ACTIVE_PRODUCT_STATUS,
      availableQuantity: 0,
      delivered: false,
      isPhysicalProduct: false,
      categoryId: createProductDto.productCategoryId,
    });
    if (
      createProductDto.imageUrls &&
      Array.isArray(createProductDto.imageUrls)
    ) {
      createProductDto.imageUrls.forEach(async (imageUrl) => {
        await this.productImageRepository.create({
          url: imageUrl,
          productId: product.id,
        });
      });
    }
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
    return product;
  }

  async updateProductQuantitySold(productQuantity: {
    productId: string;
    quantitySold: number;
  }) {
    const product = await this.productRepository.findByPk(
      productQuantity.productId,
    );
    if (!product) {
      throw new AppInputException('Unrecognized Product ID.');
    }
    await product.update({
      quantitiesSold: product.quantitiesSold + productQuantity.quantitySold,
    });
  }

  async getProductById(productId: string): Promise<ProductModel> {
    const product = await this.productRepository.findByPk(productId, {
      include: [
        ProductImageModel,
        ProductVariantModel,
        { model: ProductOptionModel, include: [ProductOptionValueModel] },
        OrganizationModel,
      ],
    });
    if (!product) {
      throw new AppInputException('Unrecognized Product ID.');
    }
    return product;
  }

  async deleteProduct(productId: string): Promise<boolean> {
    const product = await this.productRepository.findByPk(productId);
    if (!product) {
      throw new AppInputException('Unrecognized Product ID.');
    }
    product.destroy();
    const event = new ProductDeletedEvent({
      productId: product.id,
      productCategoryId: product.categoryId,
      organizationId: product.organizationId,
      name: product.name,
      type: product.type as Product_Type,
      price: product.price,
      availableQuantity: product.availableQuantity,
      status: product.status as Product_Status,
      inventoryType: product.inventoryType as Product_Inventory_Type,
      deletedAt: product.deletedAt as Date,
    });
    await this.svixEventBusServcie.publish(event);
    return true;
  }

  async updateProduct(
    updateProductDto: UpdateProductDto,
  ): Promise<ProductModel> {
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
    if (
      updateProductDto.organizationId &&
      updateProductDto.organizationId !== product.organization.id
    ) {
      const organization = await this.organizationRepository.findByPk(
        updateProductDto.organizationId,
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

  async listOrganizationProducts(
    organizationId: string,
  ): Promise<ProductModel[]> {
    const conditions: any = { isDeleted: false };
    if (organizationId != '') conditions.organizationId = organizationId;
    const products = await this.productRepository.findAll({
      where: {
        organizationId,
      },
      include: [
        ProductImageModel,
        ProductVariantModel,
        ProductOptionModel,
        OrganizationModel,
      ],
    });
    return await Promise.all(
      products.map(async (product: any) => {
        const options: any = product.options ?? [];
        for (const index in options) {
          const option = options[index];
          const [optionValue] =
            await this.productRepository.sequelizeInstance.query(
              `SELECT name FROM product_option_values WHERE option_id = '${option.id}'`,
            );
          option.dataValues.value = '';
          if (optionValue.length > 0) {
            const value: any = optionValue[0];
            option.dataValues.value = value.name;
          }
          options[index] = option;
        }
        product.options = options;
        return product;
      }),
    );
  }

  async createProductOption(
    createProductOptionDto: CreateProductOptionDto,
  ): Promise<ProductModel> {
    const product = await this.productRepository.findByPk(
      createProductOptionDto.productId,
      {
        include: [
          { model: ProductOptionModel, include: [ProductOptionValueModel] },
          ProductVariantModel,
        ],
      },
    );
    if (!product) {
      throw new AppInputException('Unrecognized Product ID.');
    }
    if (product.options.length === 5) {
      throw new AppInputException(
        'Maximum of 5 options is allowed for a product!',
      );
    }
    const productOptionExist = await this.productOptionRepository.findOne({
      where: {
        productId: createProductOptionDto.productId,
        name: createProductOptionDto.name.toLowerCase(),
      },
    });
    if (productOptionExist) {
      throw new AppInputException('Option Name already taken!');
    }
    const productOption = await this.productOptionRepository.create({
      productId: createProductOptionDto.productId,
      name: createProductOptionDto.name.toLowerCase(),
    });
    await Promise.all(
      ArrayUtil.removeDuplicates(createProductOptionDto.optionValues).map(
        async (optionValue) => {
          return await this.productOptionValueRepository.create({
            name: optionValue.toLowerCase(),
            optionId: productOption.id,
          });
        },
      ),
    );
    await product.reload({
      include: [
        ProductImageModel,
        ProductVariantModel,
        { model: ProductOptionModel, include: [ProductOptionValueModel] },
        OrganizationModel,
      ],
    });
    await this.generateProductVariants({ product });
    await product.reload({
      include: [
        ProductImageModel,
        ProductVariantModel,
        { model: ProductOptionModel, include: [ProductOptionValueModel] },
        OrganizationModel,
      ],
    });
    return product;
  }

  private async generateProductVariants(params: {
    product: ProductModel;
  }): Promise<{
    product: ProductModel;
    variants: ProductVariantModel[];
  }> {
    const optionValueNameMap = new Map<string, string>();
    const productOptionValues: string[][] = [];
    params.product.options.forEach((productOption) => {
      const optionValues = productOption.optionValues.map((optionValue) => {
        optionValueNameMap.set(optionValue.id, optionValue.name);
        return optionValue.id;
      });

      if (optionValues.length > 0) {
        productOptionValues.push(optionValues);
      }
    });

    await this.productVariantRepository.destroy({
      where: { productId: params.product.id },
    });
    params.product.variants = [];
    const optionValuesCartesianProduct =
      productOptionValues.length === 0
        ? []
        : ArrayUtil.cartesianProduct(productOptionValues);

    const variantsPomise = optionValuesCartesianProduct.map(
      async (cartesianProduct) => {
        const variantName = cartesianProduct
          .map((optionValueId) => optionValueNameMap.get(optionValueId))
          .join('-');
        const variant = await this.productVariantRepository.create({
          name: variantName,
          productId: params.product.id,
          optionValues: cartesianProduct,
          imageUrl: '',
          price: params.product.price ?? '0',
          availableQuantity: 0,
          inventoryType: Product_Inventory_Type.LIMITED_PRODUCT_INVENTORY_TYPE,
          maximumOrder: 0,
          minimumOrder: 0,
          lowStock: 0,
          status: Product_Variant_Status.INACTIVE_PRODUCT_VARIANT_STATUS,
          displayOnShop: false,
          delivered: false,
        });
        return variant;
      },
    );
    const variants = await Promise.all(variantsPomise);
    return {
      product: params.product,
      variants: variants,
    };
  }

  async deleteProductOption(productOptionId: string): Promise<ProductModel> {
    const producOption = await this.productOptionRepository.findOne({
      where: { id: productOptionId },
    });
    if (!producOption) {
      throw new AppInputException('Unrecognized product option!');
    }
    const productId = producOption.productId;
    await producOption.destroy();
    const product = await this.productRepository.findByPk(productId, {
      include: [
        { model: ProductOptionModel, include: [ProductOptionValueModel] },
        ProductVariantModel,
      ],
    });
    if (!product) {
      throw new AppInputException('Unrecognized product option!');
    }
    await this.generateProductVariants({ product });
    await product.reload({
      include: [
        ProductImageModel,
        ProductVariantModel,
        { model: ProductOptionModel, include: [ProductOptionValueModel] },
        OrganizationModel,
      ],
    });
    return product;
  }

  async updateProductOption(
    updateProductOptionDto: UpdateProductOptionDto,
  ): Promise<ProductOptionModel> {
    const producOption = await this.productOptionRepository.findByPk(
      updateProductOptionDto.productOptionId,
      {
        include: [ProductOptionValueModel],
      },
    );
    if (!producOption) {
      throw new AppInputException('Unrecognized product option!');
    }
    await producOption.update({
      name: updateProductOptionDto.name.toLowerCase(),
    });
    return producOption;
  }

  async addProductOptionValues(
    addProductOptionValuesDto: AddProductOptionValuesDto,
  ): Promise<ProductModel> {
    const producOption = await this.productOptionRepository.findByPk(
      addProductOptionValuesDto.productOptionId,
    );
    if (!producOption) {
      throw new AppInputException('Unrecognized product option!');
    }
    const lowerCasedOptionValues = addProductOptionValuesDto.names.map((name) =>
      name.toLowerCase(),
    );
    const producOptionValuesExist =
      await this.productOptionValueRepository.findOne({
        where: {
          optionId: addProductOptionValuesDto.productOptionId,
          name: { [Op.in]: lowerCasedOptionValues },
        },
      });
    if (producOptionValuesExist) {
      throw new AppInputException('At least one name is already taken!');
    }
    await Promise.all(
      addProductOptionValuesDto.names.map(async (name) => {
        return await this.productOptionValueRepository.create({
          name,
          optionId: addProductOptionValuesDto.productOptionId,
        });
      }),
    );
    const product = await this.productRepository.findByPk(
      producOption.productId,
      {
        include: [
          { model: ProductOptionModel, include: [ProductOptionValueModel] },
          ProductVariantModel,
          ProductImageModel,
        ],
      },
    );
    if (!product) {
      throw new AppInputException('Unrecognized product!');
    }
    await this.generateProductVariants({ product });
    await product.reload({
      include: [
        ProductImageModel,
        ProductVariantModel,
        { model: ProductOptionModel, include: [ProductOptionValueModel] },
        OrganizationModel,
      ],
    });
    return product;
  }

  async updateProductOptionValue(
    productionOptionValueDto: UpdateProductOptionValueDto,
  ): Promise<ProductOptionValueModel> {
    const productOptionValue = await this.productOptionValueRepository.findByPk(
      productionOptionValueDto.productOptionValueId,
    );
    if (!productOptionValue) {
      throw new AppInputException('Unrecognized product option value!');
    }
    await productOptionValue.update({
      name: productionOptionValueDto.name.toLowerCase(),
    });
    return productOptionValue;
  }

  async deleteProductOptionValue(
    productOptionValueId: string,
  ): Promise<ProductModel> {
    const productOptionValue = await this.productOptionValueRepository.findByPk(
      productOptionValueId,
      {
        include: [ProductOptionModel],
      },
    );
    if (!productOptionValue) {
      throw new AppInputException('Unrecognized product option value!');
    }
    const productId = productOptionValue.option.productId;
    await productOptionValue.destroy();
    const product = await this.productRepository.findByPk(productId, {
      include: [
        { model: ProductOptionModel, include: [ProductOptionValueModel] },
        ProductVariantModel,
      ],
    });
    if (!product) {
      throw new AppInputException('Unrecognized product option-value!');
    }
    await this.generateProductVariants({ product });
    await product.reload({
      include: [
        ProductImageModel,
        ProductVariantModel,
        { model: ProductOptionModel, include: [ProductOptionValueModel] },
        OrganizationModel,
      ],
    });
    return product;
  }

  async updateProductVariant(
    updateProductVariantDto: UpdateProductVariantDto,
  ): Promise<ProductVariantModel> {
    const productVariant = await this.productVariantRepository.findByPk(
      updateProductVariantDto.productVariantId,
    );
    if (!productVariant) {
      throw new AppInputException('Unrecognised product variant!');
    }
    const updatedProductVariant = await productVariant.update({
      ...updateProductVariantDto,
    });
    return updatedProductVariant;
  }

  async updateProductDeliveryStatus(
    updateProductDeliveryStatusDto: UpdateProductDeliveryStatus,
  ): Promise<boolean> {
    if (updateProductDeliveryStatusDto.productId) {
      const product = await this.productRepository.findByPk(
        updateProductDeliveryStatusDto.productId,
      );
      if (!product) {
        throw new AppInputException('Unrecognized product!!!');
      }
      await product.update({
        delivered: updateProductDeliveryStatusDto.delivered,
      });
    }
    if (updateProductDeliveryStatusDto.productVariantId) {
      const productVariant = await this.productVariantRepository.findByPk(
        updateProductDeliveryStatusDto.productVariantId,
      );
      if (!productVariant) {
        throw new AppInputException('Unrecognized product variant!!!');
      }
      await productVariant.update({
        delivered: updateProductDeliveryStatusDto.delivered,
      });
    }
    return true;
  }

  async getProductVariants(productId: string) {
    const productVariants = await this.productVariantRepository.findAll({
      where: { productId },
    });

    return await Promise.all(
      productVariants.map(async (productVariant: any) => {
        const optionValues = await this.productOptionValueRepository.findAll({
          where: { id: { [Op.in]: productVariant.optionValues } },
        });
        productVariant.optionValues = optionValues.map((optionValue) => ({
          id: optionValue.id,
          name: optionValue.name,
        }));
        return productVariant;
      }),
    );
  }

  async uploadProductImage(
    uploadProductImageDto: UploadProductImageDto,
  ): Promise<ProductImageUploadResponse> {
    const fileExtension = extname(uploadProductImageDto.file.originalname);
    const response = await this.supabaseFileUploadService.uploadFile({
      bucketName: PRODUCT_IMAGES_BUCKET_NAME,
      contentType: uploadProductImageDto.file.mimetype,
      fileExtension,
      filePath: uploadProductImageDto.file.path,
      storagePath: PRODUCT_IMAGES_STORAGE_PATH,
    });
    return { url: response.url };
  }
}
