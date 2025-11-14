import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseFilePipeBuilder,
  Post,
  Put,
  UploadedFile,
  UseFilters,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ProductService } from './product.service';
import {
  CreateProductDto,
  UpdateProductDeliveryStatus,
  UpdateProductDto,
  UploadProductImageDto,
} from './dto/product.dto';
import { successResponse } from 'src/core/http/responses/common.response';
import { ProductResponse } from 'src/core/http/responses/models/product.response';
import {
  AddProductOptionValuesDto,
  CreateProductOptionDto,
  UpdateProductOptionDto,
  UpdateProductOptionValueDto,
} from './dto/product-option.dto';
import { ProductOptionResponse } from 'src/core/http/responses/models/product-option.response';
import { ProductOptionValueResponse } from 'src/core/http/responses/models/product-option-value.response';
import { ProductVariantResponse } from 'src/core/http/responses/models/product-variant.response';
import { UpdateProductVariantDto } from './dto/product-variant.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { CustomUploadFileTypeValidator } from 'src/core/http/decorators/file-validator.decorator';
import { VALID_IMAGE_UPLOADS_MIME_TYPES } from 'src/core/constants';
import { ProductImageUploadResponse } from 'src/core/http/responses/models/product-image-upload.response';
import { BaseAppExceptionsFilter } from 'src/core/exceptions/base.exception';
import { diskStorage } from 'multer';

@ApiTags('products')
@Controller('products')
@ApiBearerAuth()
@ApiBasicAuth()
@UseFilters(BaseAppExceptionsFilter)
export class ProductController {
  constructor(protected readonly productService: ProductService) {}

  @ApiOperation({
    description: 'Create product.',
  })
  @ApiBody({ type: CreateProductDto })
  @ApiResponse({
    type: ProductResponse,
    description: 'Create product response.',
  })
  @Post()
  async createProduct(@Body() body: CreateProductDto) {
    const product = await this.productService.createProduct(body);
    return successResponse(product);
  }

  @ApiOperation({
    description: 'Get product by id.',
  })
  @ApiResponse({
    type: ProductResponse,
    description: 'Get product by id response.',
  })
  @Get(':productId')
  async getProductById(@Param('productId') productId: string) {
    const product = await this.productService.getProductById(productId);
    return successResponse(product);
  }

  @ApiOperation({
    description: 'Delete product by id.',
  })
  @ApiResponse({
    type: Boolean,
    description: 'Delete product by id response.',
  })
  @Delete(':productId')
  async deleteProduct(@Param('productId') productId: string) {
    const deleted = await this.productService.deleteProduct(productId);
    return successResponse(deleted);
  }

  @ApiOperation({
    description: 'Update product.',
  })
  @ApiBody({ type: UpdateProductDto })
  @ApiResponse({
    type: ProductResponse,
    description: 'Update product response.',
  })
  @Put()
  async updateProduct(@Body() body: UpdateProductDto) {
    const product = await this.productService.updateProduct(body);
    return successResponse(product);
  }

  @ApiOperation({
    description: 'Retrieve an organization products.',
  })
  @ApiResponse({
    type: [ProductResponse],
    description: 'Retrieve an organization products response.',
  })
  @Get('organization/:organizationId')
  async listOrganizationProducts(
    @Param('organizationId') organizationId: string,
  ) {
    const products = await this.productService.listOrganizationProducts(
      organizationId,
    );
    return successResponse(products);
  }

  @ApiOperation({
    description:
      'Create product option. Note: This creates the product variants with the product option values.',
  })
  @ApiBody({
    type: CreateProductOptionDto,
  })
  @ApiResponse({
    type: ProductResponse,
    description: 'Create product option response.',
  })
  @Post('option')
  async createProductOption(@Body() body: CreateProductOptionDto) {
    const product = await this.productService.createProductOption(body);
    return successResponse(product);
  }

  @ApiOperation({
    description: 'Delete product option.',
  })
  @ApiResponse({
    type: ProductResponse,
    description: 'Delete product option response.',
  })
  @Delete('option/:productOptionId')
  async deleteProductOption(@Param('productOptionId') productOptionId: string) {
    const product = await this.productService.deleteProductOption(
      productOptionId,
    );
    return successResponse(product);
  }

  @ApiOperation({
    description: 'Update product option.',
  })
  @ApiBody({ type: UpdateProductOptionDto })
  @ApiResponse({
    type: ProductOptionResponse,
    description: 'Update product option response.',
  })
  @Put('option')
  async updateProductOption(@Body() body: UpdateProductOptionDto) {
    const productOption = await this.productService.updateProductOption(body);
    return successResponse(productOption);
  }

  @ApiOperation({
    description: 'Add product option values.',
  })
  @ApiBody({ type: AddProductOptionValuesDto })
  @ApiResponse({
    type: ProductResponse,
    description: 'Add product option values response.',
  })
  @Post('option/option-value')
  async addProductOptionValues(@Body() body: AddProductOptionValuesDto) {
    const product = await this.productService.addProductOptionValues(body);
    return successResponse(product);
  }

  @ApiOperation({
    description: 'Update product option value.',
  })
  @ApiBody({ type: UpdateProductOptionValueDto })
  @ApiResponse({
    type: ProductOptionValueResponse,
    description: 'Update product option value response.',
  })
  @Put('option/option-value')
  async updateProductOptionValue(@Body() body: UpdateProductOptionValueDto) {
    const productOptionValue =
      await this.productService.updateProductOptionValue(body);
    return successResponse(productOptionValue);
  }

  @ApiOperation({
    description: 'Delete product option value.',
  })
  @ApiResponse({
    type: ProductResponse,
    description: 'Delete product option value response.',
  })
  @Delete('option/option-value/:productOptionValueId')
  async deleteProductOptionValue(
    @Param('productOptionValueId') productOptionValueId: string,
  ) {
    const product = await this.productService.deleteProductOptionValue(
      productOptionValueId,
    );
    return successResponse(product);
  }

  @ApiOperation({
    description: 'Update product variant.',
  })
  @ApiBody({ type: UpdateProductVariantDto })
  @ApiResponse({
    type: ProductVariantResponse,
    description: 'Update product variant response.',
  })
  @Put('variant')
  async updateProductVariant(@Body() body: UpdateProductVariantDto) {
    const productVariant = await this.productService.updateProductVariant(body);
    return successResponse(productVariant);
  }

  @ApiOperation({
    description: 'Retrieve a product variants.',
  })
  @ApiResponse({
    type: [ProductVariantResponse],
    description: 'Retrieve a product variants response.',
  })
  @Get('variant/:productId')
  async getProductVariants(@Param('productId') productId: string) {
    const variants = await this.productService.getProductVariants(productId);
    return successResponse(variants);
  }

  @ApiOperation({
    description: 'Update product delivery status.',
  })
  @ApiBody({ type: UpdateProductDeliveryStatus })
  @ApiResponse({
    type: Boolean,
    description: 'Update product delivery status response.',
  })
  @Put('delivery-status')
  async updateProductDeliveryStatus(@Body() body: UpdateProductDeliveryStatus) {
    const updated = await this.productService.updateProductDeliveryStatus(body);
    return successResponse(updated);
  }

  @ApiOperation({
    description: 'Upload product image and return the url.',
  })
  @ApiBody({ type: UploadProductImageDto })
  @ApiResponse({
    type: ProductImageUploadResponse,
    description: 'Upload product image response.',
  })
  @ApiConsumes('multipart/form-data')
  @Post('upload-image')
  @UseInterceptors(
    FileInterceptor('file', {
      preservePath: true,
      storage: diskStorage({ destination: './uploads' }),
    }),
  )
  async uploadProductImage(
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addValidator(
          new CustomUploadFileTypeValidator({
            fileType: VALID_IMAGE_UPLOADS_MIME_TYPES,
          }),
        )
        .build({
          errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        }),
    )
    file: Express.Multer.File,
  ) {
    const imageUploadResponse = await this.productService.uploadProductImage({
      file,
    });
    return successResponse(imageUploadResponse);
  }
}
