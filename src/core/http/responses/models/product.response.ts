import {
  Product_Inventory_Type,
  Product_Status,
  Product_Type,
} from 'src/core/types/enums/product.enums';
import { ProductCategoryResponse } from './product-category.response';
import { ProductImageResponse } from './product-image.response';
import { ProductOptionResponse } from './product-option.response';
import { ProductVariantResponse } from './product-variant.response';
import { ApiProperty } from '@nestjs/swagger';

export class ProductResponse {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: false, type: Array<ProductCategoryResponse> })
  category?: ProductCategoryResponse;

  @ApiProperty({
    required: true,
    type: () => Product_Type,
    enum: () => Product_Type,
    enumName: 'ProductType',
  })
  type: Product_Type;

  @ApiProperty({
    required: true,
    type: () => Product_Inventory_Type,
    enum: () => Product_Inventory_Type,
    enumName: 'ProductInventoryType',
  })
  inventoryType: Product_Inventory_Type;

  @ApiProperty({ required: true, type: Number })
  availableQuantity: number;

  @ApiProperty({
    required: true,
    type: () => Product_Status,
    enum: () => Product_Status,
    enumName: 'ProductStatus',
  })
  status: Product_Status;

  @ApiProperty({ required: true, type: String })
  name: string;

  @ApiProperty({ required: false, type: String })
  description?: string;

  @ApiProperty({ required: true, type: String })
  price: string;

  @ApiProperty({ required: true, type: Array<ProductImageResponse> })
  images: ProductImageResponse[];

  @ApiProperty({ required: false, type: Array<ProductOptionResponse> })
  options?: ProductOptionResponse[] | undefined;

  @ApiProperty({ required: false, type: Array<ProductVariantResponse> })
  variants?: ProductVariantResponse[] | undefined;

  @ApiProperty({ required: true, type: Boolean })
  displayOnShop: boolean;

  @ApiProperty({ required: true, type: Boolean })
  delivered: boolean;

  @ApiProperty({ required: true, type: Boolean })
  isPhysicalProduct: boolean;
}
