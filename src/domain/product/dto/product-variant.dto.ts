import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  Product_Inventory_Type,
  Product_Variant_Status,
} from 'src/core/types/enums/product.enums';

export class UpdateProductVariantDto {
  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  productVariantId: string;

  @ApiProperty({ required: false, type: String })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiProperty({
    required: false,
    enum: Product_Variant_Status,
    enumName: 'Product_Variant_Status',
    example: Product_Variant_Status.ACTIVE_PRODUCT_VARIANT_STATUS,
  })
  @IsOptional()
  @IsEnum(Product_Variant_Status)
  status?: Product_Variant_Status;

  @ApiProperty({
    required: false,
    enum: Product_Inventory_Type,
    enumName: 'Product_Inventory_Type',
    example: Product_Inventory_Type.UNLIMITED_PRODUCT_INVENTORY_TYPE,
  })
  @IsOptional()
  @IsEnum(Product_Inventory_Type)
  inventoryType?: Product_Inventory_Type;

  @ApiProperty({ required: false, type: Number })
  @IsOptional()
  @IsNumber()
  availableQuantity?: number;

  @ApiProperty({ required: false, type: Number })
  @IsOptional()
  @IsNumber()
  minimumOrder?: number;

  @ApiProperty({ required: false, type: Number })
  @IsOptional()
  @IsNumber()
  maximumOrder?: number;

  @ApiProperty({ required: false, type: Number })
  @IsOptional()
  @IsNumber()
  lowStock?: number;

  @ApiProperty({ required: false, type: String })
  @IsOptional()
  @IsString()
  price?: string;

  @ApiProperty({ required: false, type: Boolean })
  @IsOptional()
  @IsBoolean()
  displayOnShop?: boolean;
}
