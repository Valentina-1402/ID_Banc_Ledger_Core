import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { ProductCategoryRepository } from 'src/core/database/repositories/product-category.repo';
import {
  CreateProductCategoryPayload,
  QueryProductCategoryDto,
  UpdateProductCategoryPayload,
} from './dto/product-category.dto';
import { ProductCategoryResponse } from 'src/core/http/responses/models/product-category.response';
import { SvixIntegrationEventBusService } from 'src/domain/notification/event/svix/svix-integration-event-bus.service';
import { ProductCategoryCreatedEvent } from 'src/core/events/product-category-created.event';
import { AppInputException } from 'src/core/exceptions';
import { ProductCategoryUpdatedEvent } from 'src/core/events/product-category-updated.event';
import { ProductCategoryDeletedEvent } from 'src/core/events/product-category-deleted.event';

@Injectable()
export class ProductCategoryService {
  constructor(
    @Inject(APP_REPOSITORIES.PRODUCT_CATEGORY)
    private readonly productCategoryRepository: ProductCategoryRepository,
    private readonly svixEventBusServcie: SvixIntegrationEventBusService,
  ) {}

  async create(
    createProductCategoryPayload: CreateProductCategoryPayload,
  ): Promise<ProductCategoryResponse> {
    const productCategory = await this.productCategoryRepository.create({
      ...createProductCategoryPayload,
      active: true,
    });
    const event = new ProductCategoryCreatedEvent({
      productCategoryId: productCategory.id,
      name: productCategory.name,
      active: productCategory.active,
      createdAt: productCategory.createdAt,
    });
    await this.svixEventBusServcie.publish(event);
    return productCategory;
  }

  async update(
    id: string,
    updateProductCategoryPayload: UpdateProductCategoryPayload,
  ): Promise<ProductCategoryResponse> {
    const productCategory = await this.productCategoryRepository.findByPk(id);
    if (!productCategory) {
      throw new AppInputException('Product Category not found');
    }
    productCategory.set({ ...updateProductCategoryPayload });
    await productCategory.save();
    const event = new ProductCategoryUpdatedEvent({
      productCategoryId: productCategory.id,
      name: productCategory.name,
      active: productCategory.active,
      updatedAt: productCategory.updatedAt as string,
    });
    await this.svixEventBusServcie.publish(event);
    return productCategory;
  }

  async list(
    query: QueryProductCategoryDto,
  ): Promise<ProductCategoryResponse[]> {
    const productCategories = await this.productCategoryRepository.findAll({
      where: { ...query },
    });
    return productCategories;
  }

  async delete(id: string): Promise<string> {
    const productCategory = await this.productCategoryRepository.findByPk(id);
    if (!productCategory) {
      throw new AppInputException('Product Category not found');
    }
    const event = new ProductCategoryDeletedEvent({
      productCategoryId: productCategory.id,
      name: productCategory.name,
      active: productCategory.active,
      deletedAt: productCategory.deletedAt as Date,
    });
    await productCategory.destroy();
    await this.svixEventBusServcie.publish(event);
    return 'Product Category deleted successfully';
  }
}
