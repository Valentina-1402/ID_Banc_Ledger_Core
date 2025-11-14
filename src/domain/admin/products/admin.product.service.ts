import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import OrganizationModel from 'src/core/database/models/organization.model';
import ProductImageModel from 'src/core/database/models/product-image.model';
import ProductOptionValueModel from 'src/core/database/models/product-option-value.model';
import ProductOptionModel from 'src/core/database/models/product-option.model';
import ProductVariantModel from 'src/core/database/models/product-variant.model';
import ProductModel from 'src/core/database/models/product.model';
import { ProductRepository } from 'src/core/database/repositories/product.repo';
import { AppInputException } from 'src/core/exceptions';

@Injectable()
export class AdminProductService {
    constructor(
        @Inject(APP_REPOSITORIES.PRODUCTS)
        private readonly productRepository: ProductRepository,
    ) { }

    async listProducts(): Promise<ProductModel[]> {
        const products = await this.productRepository.findAll({
            include: [
                ProductImageModel,
                OrganizationModel,
                ProductVariantModel,
                { model: ProductOptionModel, include: [ProductOptionValueModel] },
            ],
        });
        return products;
    }

    async getProductById(productId: string): Promise<ProductModel> {
        const product = await this.productRepository.findByPk(productId, {
            include: [
                ProductImageModel,
                OrganizationModel,
                ProductVariantModel,
                { model: ProductOptionModel, include: [ProductOptionValueModel] },
            ],
        });
        if (!product) {
            throw new AppInputException('Unrecognized product ID!!!');
        }
        return product;
    }

    async listOrganizationProducts(
        organizationId: string,
    ): Promise<ProductModel[]> {
        const products = await this.productRepository.findAll({
            where: {
                organizationId: organizationId,
            },
            include: [
                ProductImageModel,
                OrganizationModel,
                ProductVariantModel,
                { model: ProductOptionModel, include: [ProductOptionValueModel] },
            ],
        });
        return products;
    }
}
