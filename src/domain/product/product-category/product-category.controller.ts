import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ProductCategoryService } from './product-category.service';
import {
  CreateProductCategoryPayload,
  QueryProductCategoryDto,
  UpdateProductCategoryPayload,
} from './dto/product-category.dto';
import { ProductCategoryResponse } from 'src/core/http/responses/models/product-category.response';
import { successResponse } from 'src/core/http/responses/common.response';

@ApiTags('product category')
@Controller('product-category')
export class ProductCategoryController {
  constructor(private productCategoryService: ProductCategoryService) {}

  @ApiOperation({
    description: 'Create product category.',
  })
  @ApiBody({ type: CreateProductCategoryPayload })
  @ApiResponse({
    type: ProductCategoryResponse,
    description: 'Create product category response.',
  })
  @Post()
  async create(@Body() body: CreateProductCategoryPayload) {
    const productCategory = await this.productCategoryService.create(body);
    return successResponse(productCategory);
  }

  @ApiOperation({
    description: 'Update product category.',
  })
  @ApiBody({ type: UpdateProductCategoryPayload })
  @ApiResponse({
    type: ProductCategoryResponse,
    description: 'Update product category response.',
  })
  @Put(':productCategoryId')
  async update(
    @Param('productCategoryId') productCategoryId: string,
    @Body() body: UpdateProductCategoryPayload,
  ) {
    const productCategory = await this.productCategoryService.update(
      productCategoryId,
      body,
    );
    return successResponse(productCategory);
  }

  @ApiOperation({
    description: 'Retrieve all product categories.',
  })
  @ApiResponse({
    type: Array<ProductCategoryResponse>,
    description: 'Retrieve all product categories response.',
  })
  @Get()
  async getAll(@Query() query: QueryProductCategoryDto) {
    const productCategories = await this.productCategoryService.list(query);
    return successResponse(productCategories);
  }

  @ApiOperation({
    description: 'Delete product category.',
  })
  @ApiResponse({
    type: String,
    description: 'Delete product category response.',
  })
  @Delete(':productCategoryId')
  async delete(@Param('productCategoryId') productCategoryId: string) {
    const message = await this.productCategoryService.delete(productCategoryId);
    return successResponse(message);
  }
}
