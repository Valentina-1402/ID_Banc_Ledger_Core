import { ProductService } from 'src/domain/product/product.service';
import { SchoolablePayProductService } from './products.service';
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
  Query,
  UploadedFile,
  UseFilters,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiParam,
  ApiConsumes,
  ApiSecurity,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { successResponse } from 'src/core/http/responses/common.response';
import {
  AttachSchoolProductDto,
  CreateSchoolablePayProduct,
} from './dtos/index.dto';
import { ProductResponse } from 'src/core/http/responses/models/product.response';
import {
  UpdateProductDeliveryStatus,
  UpdateProductDto,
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
import { SchoolAuth } from '../decorator/schoolauth.decorator';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { FilterQueryOrder } from 'src/core/types/types';

@ApiTags('SchoolablePay products')
@Controller('app/schoolablepay/products')
@UseFilters(BaseAppExceptionsFilter)
@ApiSecurity({
  'x-api-key': [],
})
export class SchoolablePayProductController {
  constructor(
    protected readonly productService: ProductService,
    protected readonly schoolableProductService: SchoolablePayProductService,
  ) {}

  @Put()
  @ApiOperation({
    description: 'Create schoolablepay product.',
  })
  @ApiBody({ type: CreateSchoolablePayProduct })
  @ApiResponse({
    type: ProductResponse,
    description: 'Create product response.',
  })
  async createSchoolProduct(
    @Body() body: CreateSchoolablePayProduct,
    @SchoolAuth() schoolId: string,
  ) {
    const product = await this.schoolableProductService.createSchoolProduct(
      body,
      schoolId,
    );
    return successResponse(product);
  }

  @ApiOperation({
    description: 'Retrieve a schoolablepay school products.',
  })
  @ApiResponse({
    type: [ProductResponse],
    description: 'Retrieve a school products response.',
  })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'pageNumber', required: false, type: Number })
  @ApiQuery({
    name: 'order',
    required: false,
    enum: Object.values(FilterQueryOrder),
  })
  @ApiQuery({ name: 'filterJsonUrlEncoded', required: false, type: String })
  @Get()
  async getProducts(
    @Query() query: PaginationQueryDto,
    @SchoolAuth() schoolId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);

    const products = await this.schoolableProductService.getSchoolProducts(
      schoolId,
      queryInput,
    );
    return successResponse(products);
  }

  @ApiOperation({
    description: 'Update schoolablepay school product.',
  })
  @ApiBody({ type: UpdateProductDto })
  @ApiResponse({
    type: ProductResponse,
    description: 'Update product response.',
  })
  @Post()
  async updateSchoolProduct(
    @Body() body: UpdateProductDto,
  ) {
    const product = await this.schoolableProductService.updateProduct(body);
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
    if (deleted)
      await this.schoolableProductService.deleteSchoolProduct(productId);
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
  @Put('option')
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
  @Post('option')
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
  @Put('option/option-value')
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
  @Post('option/option-value')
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
  @Post('variant')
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
  @Post('delivery-status')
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

  @Put('/attach')
  @ApiBody({
    type: AttachSchoolProductDto,
  })
  @ApiOperation({
    description: 'Attaches a product to a classroom or group',
  })
  async attachProduct(
    @Body() data: AttachSchoolProductDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.schoolableProductService.attachProduct(
      data,
      schoolId,
    );
    return successResponse(response);
  }

  @Delete('/remove/product/:attachmentId')
  @ApiParam({
    type: String,
    name: 'attachmentId',
  })
  @ApiOperation({
    description: 'Removes product attached to a group or classroom',
  })
  async removeAttachment(
    @Param('attachmentId') attachmentId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const response =
      await this.schoolableProductService.removeProductAttachment(
        attachmentId,
        schoolId,
      );
    return successResponse(response, {
      message: 'Product attachment removed successfully.',
    });
  }
}
