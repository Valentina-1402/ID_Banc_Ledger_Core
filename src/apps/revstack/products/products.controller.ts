import { ProductController } from 'src/domain/product/product.controller';
import { ProductService } from 'src/domain/product/product.service';
import { RevstackProductService } from './products.service';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseFilePipeBuilder,
  Patch,
  Post,
  Put,
  Query,
  UploadedFile,
  UseFilters,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiBasicAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiParam,
  ApiConsumes,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { successResponse } from 'src/core/http/responses/common.response';
import { CreateRevstackProduct } from './dtos/index.dto';
import { ProductResponse } from 'src/core/http/responses/models/product.response';
import {
  ProductOrderResponseDto,
  UpdateProductDeliveryStatus,
  UpdateProductDto,
  UpdateProductOrderDto,
  UploadProductImageDto,
} from 'src/domain/product/dto/product.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { VALID_IMAGE_UPLOADS_MIME_TYPES } from 'src/core/constants';
import { ProductImageUploadResponse } from 'src/core/http/responses/models/product-image-upload.response';
import { ProductOptionValueResponse } from 'src/core/http/responses/models/product-option-value.response';
import { ProductOptionResponse } from 'src/core/http/responses/models/product-option.response';
import { ProductVariantResponse } from 'src/core/http/responses/models/product-variant.response';
import { CustomUploadFileTypeValidator } from 'src/domain/kyc-service/common/validator';
import {
  CreateProductOptionDto,
  UpdateProductOptionDto,
  AddProductOptionValuesDto,
  UpdateProductOptionValueDto,
} from 'src/domain/product/dto/product-option.dto';
import { UpdateProductVariantDto } from 'src/domain/product/dto/product-variant.dto';
import { page } from 'pdfkit';
import { filter } from 'rxjs';
import {
  PaginationQueryDto,
  HttpResourceQuery,
} from 'src/core/utils/paginator/query-dto';

@ApiTags('Revstack products')
@Controller('app/revstack/organization/:organizationId/products')
@ApiBearerAuth()
@ApiBasicAuth()
@UseFilters(BaseAppExceptionsFilter)
export class RevstackAppProductController extends ProductController {
  constructor(
    protected readonly productService: ProductService,
    protected readonly revstackProductService: RevstackProductService,
  ) {
    super(productService);
  }

  @Post()
  @ApiOperation({
    description: 'Create revstack product.',
  })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiBody({ type: CreateRevstackProduct })
  @ApiResponse({
    type: ProductResponse,
    description: 'Create product response.',
  })
  async createProduct(@Body() body: CreateRevstackProduct) {
    const product = await this.revstackProductService.createProduct(body);
    return successResponse(product);
  }

  @ApiOperation({
    description: 'Retrieve a revstack organization products.',
  })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiResponse({
    type: [ProductResponse],
    description: 'Retrieve an organization products response.',
  })
  @Get()
  async getProducts(
    @Param('organizationId') organizationId: string,
    @Query() paginationQuery: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(paginationQuery);
    const products =
      await this.revstackProductService.getRevstackOrganizationProducts(
        organizationId,
        queryInput,
      );
    return successResponse(products);
  }

  @ApiOperation({
    description: 'Retrieve a revstack product orders.',
  })
  @ApiResponse({
    type: ProductOrderResponseDto,
  })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'productId', type: String })
  @ApiQuery({ name: 'filterJsonUrlEncoded', required: false, type: String })
  @Get('orders/:productId')
  async getProductOrders(
    @Param('organizationId') organizationId: string,
    @Param('productId') productId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const orders = await this.revstackProductService.findProductOrders(
      organizationId,
      productId,
      queryInput,
    );
    return successResponse(orders);
  }

  // get one order
  @ApiOperation({
    description: 'Retrieve a revstack product order.',
  })
  @ApiResponse({
    type: ProductOrderResponseDto,
  })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'productId', type: String })
  @ApiParam({ name: 'orderId', type: String })
  @Get('orders/:productId/:orderId')
  async getProductOrder(
    @Param('organizationId') organizationId: string,
    @Param('productId') productId: string,
    @Param('orderId') orderId: string,
  ) {
    const order = await this.revstackProductService.findProductOrder(
      organizationId,
      productId,
      orderId,
    );
    return successResponse(order);
  }

  // update product order
  @ApiOperation({
    description: 'Update revstack product order.',
  })
  @ApiResponse({
    type: ProductOrderResponseDto,
  })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'productId', type: String })
  @ApiParam({ name: 'orderId', type: String })
  @ApiBody({ type: UpdateProductOrderDto })
  @Patch('orders/:productId/:orderId')
  async updateProductOrder(
    @Param('organizationId') organizationId: string,
    @Param('productId') productId: string,
    @Param('orderId') orderId: string,
    @Body() body: UpdateProductOrderDto,
  ) {
    const order = await this.revstackProductService.updateProductOrder(
      orderId,
      productId,
      organizationId,
      body,
    );
    return successResponse(order);
  }

  @ApiOperation({
    description: 'Update revstack product.',
  })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiBody({ type: UpdateProductDto })
  @ApiResponse({
    type: ProductResponse,
    description: 'Update product response.',
  })
  @ApiParam({ name: 'organizationId', type: String })
  @Put()
  async updateProduct(@Body() body: UpdateProductDto) {
    const product = await this.revstackProductService.updateProduct(body);
    return successResponse(product);
  }

  @ApiOperation({
    description: 'Get product by id.',
  })
  @ApiResponse({
    type: ProductResponse,
    description: 'Get product by id response.',
  })
  @ApiParam({ name: 'organizationId', type: String })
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
  @ApiParam({ name: 'organizationId', type: String })
  @Delete(':productId')
  async deleteProduct(@Param('productId') productId: string) {
    const deleted = await this.productService.deleteProduct(productId);
    return successResponse(deleted);
  }

  // @ApiOperation({
  //   description: 'Update product.',
  // })
  // @ApiBody({ type: UpdateProductDto })
  // @ApiResponse({
  //   type: ProductResponse,
  //   description: 'Update product response.',
  // })
  // @Put()
  // async updateProduct(@Body() body: UpdateProductDto) {
  //   const product = await this.productService.updateProduct(body);
  //   return successResponse(product);
  // }

  // @ApiOperation({
  //   description: 'Retrieve an organization products.',
  // })
  // @ApiResponse({
  //   type: [ProductResponse],
  //   description: 'Retrieve an organization products response.',
  // })
  // @ApiParam({ name: 'organizationId', type: String })
  // @Get('organization/:organizationId')
  // async listOrganizationProducts(
  //   @Param('organizationId') organizationId: string,
  // ) {
  //   const products = await this.productService.listOrganizationProducts(
  //     organizationId,
  //   );
  //   return successResponse(products);
  // }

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
  @ApiParam({ name: 'organizationId', type: String })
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
  @ApiParam({ name: 'organizationId', type: String })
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
  @ApiParam({ name: 'organizationId', type: String })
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
  @ApiParam({ name: 'organizationId', type: String })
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
  @ApiParam({ name: 'organizationId', type: String })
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
  @ApiParam({ name: 'organizationId', type: String })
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
  @ApiParam({ name: 'organizationId', type: String })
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
  @ApiParam({ name: 'organizationId', type: String })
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
  @ApiParam({ name: 'organizationId', type: String })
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
  @ApiParam({ name: 'organizationId', type: String })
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
