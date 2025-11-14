import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  Product_Type,
  Product_Inventory_Type,
} from 'src/core/types/enums/product.enums';

export class CreateSchoolablePayProduct {
  @ApiProperty({
    type: () => Product_Type,
    enum: Product_Type,
    enumName: 'Product_Type',
    example: Product_Type.SELLING_PRODUCT_TYPE,
  })
  @IsNotEmpty()
  @IsEnum(Product_Type)
  type: Product_Type;

  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  description?: string;

  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  price: string;

  @ApiProperty({
    enum: Product_Inventory_Type,
    enumName: 'Product_Inventory_Type',
    example: Product_Inventory_Type.UNLIMITED_PRODUCT_INVENTORY_TYPE,
  })
  @IsNotEmpty()
  @IsEnum(Product_Inventory_Type)
  inventoryType: Product_Inventory_Type;

  @ApiProperty({
    type: Array<string>,
    isArray: true,
    example: ['https://shorturl.at/fjOS3', 'https://shorturl.at/fjOS3'],
  })
  @IsString({ each: true })
  @IsOptional()
  @IsArray()
  imageUrls: string[];

  @ApiProperty({ type: Boolean, example: true })
  @IsNotEmpty()
  @IsBoolean()
  displayOnShop: boolean;

  @ApiProperty({ type: String })
  @IsOptional()
  @IsString()
  categoryId?: string;
}

export class CreateSchoolableProductOptionDto {
  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ type: Array<string>, isArray: true })
  @IsNotEmpty()
  @IsString({ each: true })
  @IsArray()
  optionValues: string[];
}

export class UpdateSchoolableProductOptionDto {
  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  productOptionId: string;

  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  name: string;
}

export class AttachSchoolProductDto {
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: 'Product ID',
    required: true,
  })
  productId: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: 'Optional variantId',
    required: false,
  })
  variantId?: string;

  @IsNotEmpty()
  @IsArray()
  @ApiProperty({ type: String, required: true, isArray: true })
  termId: string[];

  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: 'Optional groupId',
    required: false,
  })
  groupId?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: 'Optional classroomId',
    required: false,
  })
  classroomId?: string;
}

export class UpdateClassroomSchoolProductDto {
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: 'Product ID',
    required: true,
  })
  productId: string;

  @IsNotEmpty()
  @IsArray()
  @ApiProperty({ type: String, required: true, isArray: true })
  termId: string[];

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    type: String,
    required: true,
  })
  classroomId: string;
}
