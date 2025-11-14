import { ApiProperty } from '@nestjs/swagger';
import {
  Product_Inventory_Type,
  Product_Variant_Status,
} from 'src/core/types/enums/product.enums';

export class ProductVariantResponse {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: String })
  productId: string;

  @ApiProperty({ required: false, type: String })
  name?: string;

  @ApiProperty({ required: true, type: String })
  imageUrl: string;

  @ApiProperty({
    required: true,
    type: () => Product_Variant_Status,
    enum: () => Product_Variant_Status,
    enumName: 'ProductVariantStatus',
  })
  status: Product_Variant_Status;

  @ApiProperty({
    required: true,
    type: () => Product_Inventory_Type,
    enum: () => Product_Inventory_Type,
    enumName: 'ProductInventoryType',
  })
  inventoryType: Product_Inventory_Type;

  @ApiProperty({ required: true, type: Number })
  availableQuantity: number;

  @ApiProperty({ required: true, type: Number })
  minimumOrder: number;

  @ApiProperty({ required: true, type: Number })
  maximumOrder: number;

  @ApiProperty({ required: true, type: String })
  price: string;

  @ApiProperty({ required: true, type: Boolean })
  displayOnShop: boolean;

  @ApiProperty({ required: true, type: Boolean })
  delivered: boolean;
}
