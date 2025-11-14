import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import InvoiceItemsModel from 'src/core/database/models/invoice-items.model';
import InvoiceModel from 'src/core/database/models/invoice.model';
import OrganizationModel from 'src/core/database/models/organization.model';
import ProductImageModel from 'src/core/database/models/product-image.model';
import ProductOptionModel from 'src/core/database/models/product-option.model';
import ProductVariantModel from 'src/core/database/models/product-variant.model';
import ProductModel from 'src/core/database/models/product.model';
import { OrderStatus } from 'src/core/database/models/revstack-app-orders.model';
import RevstackVendorModel from 'src/core/database/models/vendor.model';
import {
  Product_Inventory_Type,
  Product_Status,
  Product_Type,
} from 'src/core/types/enums/product.enums';

export class CreateProductDto {
  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  organizationId: string;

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
  productCategoryId: string;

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
  @IsNotEmpty()
  @IsArray()
  imageUrls: string[];

  @ApiProperty({ type: Boolean, example: true })
  @IsNotEmpty()
  @IsBoolean()
  displayOnShop: boolean;
}

export class UpdateProductDto {
  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  productId: string;

  @ApiProperty({
    required: false,
    enum: Product_Type,
    enumName: 'Product_Type',
    example: Product_Type.SELLING_PRODUCT_TYPE,
  })
  @IsOptional()
  @IsEnum(Product_Type)
  type?: Product_Type;

  @ApiProperty({ required: false, type: String })
  @IsOptional()
  @IsString()
  organizationId?: string;

  @ApiProperty({ required: false, type: String })
  @IsOptional()
  @IsString()
  productCategoryId?: string;

  @ApiProperty({ required: false, type: String })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ required: false, type: String })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false, type: String })
  @IsOptional()
  @IsString()
  price?: string;

  @ApiProperty({
    required: false,
    enum: Product_Inventory_Type,
    enumName: 'Product_Inventory_Type',
    example: Product_Inventory_Type.UNLIMITED_PRODUCT_INVENTORY_TYPE,
  })
  @IsOptional()
  @IsEnum(Product_Inventory_Type)
  inventoryType?: Product_Inventory_Type;

  @ApiProperty({
    required: false,
    enum: Product_Status,
    enumName: 'Product_Status',
    example: Product_Status.ACTIVE_PRODUCT_STATUS,
  })
  @IsOptional()
  @IsEnum(Product_Status)
  status?: Product_Status;

  @ApiProperty({ required: false, type: Number })
  @IsOptional()
  @IsNumber()
  availableQuantity?: number;

  @ApiProperty({
    required: false,
    type: Array<string>,
    isArray: true,
    example: ['https://shorturl.at/fjOS3', 'https://shorturl.at/fjOS3'],
  })
  @IsOptional()
  @IsString({ each: true })
  @IsArray()
  newImageUrls: string[] | undefined;

  @ApiProperty({
    required: false,
    type: Array<string>,
    isArray: true,
  })
  @IsOptional()
  @IsString({ each: true })
  @IsArray()
  toDeleteProductImageIds: string[] | undefined;

  @ApiProperty({ required: false, type: Boolean })
  @IsOptional()
  @IsBoolean()
  displayOnShop?: boolean;

  @ApiProperty({ required: false, type: Boolean })
  @IsOptional()
  @IsBoolean()
  isPhysicalProduct?: boolean;
}

export class UpdateProductDeliveryStatus {
  @ApiProperty({ required: false, type: String })
  @IsOptional()
  @IsString()
  productId?: string;

  @ApiProperty({ required: false, type: String })
  @IsOptional()
  @IsString()
  productVariantId?: string;

  @ApiProperty({ type: Boolean, example: true })
  @IsNotEmpty()
  @IsBoolean()
  delivered: boolean;
}

export class UpdateProductOrderDto {
  @ApiProperty({ type: String })
  @IsOptional()
  @Transform(({ value }) => value && new Date(value))
  @IsDate()
  deliveryDate: Date;

  @ApiProperty({ enum: OrderStatus, enumName: 'OrderStatus' })
  @IsOptional()
  @IsEnum(OrderStatus)
  status: OrderStatus;

  @ApiProperty({ type: String })
  @IsOptional()
  @Transform(({ value }) => value && new Date(value))
  @IsDate()
  orderConfirmedDate: Date;

  @ApiProperty({ type: String })
  @IsOptional()
  @Transform(({ value }) => value && new Date(value))
  @IsDate()
  orderDeliveredDate: Date;

  @ApiProperty({ type: String })
  @IsOptional()
  @Transform(({ value }) => value && new Date(value))
  @IsDate()
  orderCancelledDate: Date;

  @ApiProperty({ type: String })
  @IsOptional()
  @Transform(({ value }) => value && new Date(value))
  @IsDate()
  orderReturnedDate: Date;

  @ApiProperty({ type: String })
  @IsOptional()
  @Transform(({ value }) => value && new Date(value))
  @IsDate()
  orderRefundedDate: Date;

  @ApiProperty({ type: Date })
  @IsOptional()
  @IsString()
  orderReturnedReason: string;

  @ApiProperty({ type: String, example: '2021-09-01T00:00:00.000Z' })
  @IsOptional()
  @Transform(({ value }) => value && new Date(value))
  @IsDate()
  orderProcessedDate: Date;
}

export class UploadProductImageDto {
  @ApiProperty({ format: 'binary', required: true, type: 'string' })
  file: Express.Multer.File;
}

export class InvoiceItemsResponseDto implements Partial<InvoiceItemsModel> {
  @ApiProperty({
    type: String,
  })
  invoiceId: string;

  @ApiProperty({
    type: Object,
  })
  discount: object;

  @ApiProperty({
    type: Object,
  })
  tax: object;

  @ApiProperty({
    type: String,
  })
  productId: string;

  @ApiProperty({
    type: Object,
  })
  productSnapshot: object;

  @ApiProperty({
    type: String,
  })
  itemDetails: string;

  @ApiProperty({
    type: Number,
  })
  quantity: number;

  @ApiProperty({
    type: Number,
  })
  itemRate: number;

  @ApiProperty({
    type: Boolean,
  })
  isDeleted: boolean;

  @ApiProperty({
    type: InvoiceModel,
  })
  invoice: InvoiceModel;

  @ApiProperty({
    type: String,
  })
  id: string;

  @ApiProperty({
    type: String,
  })
  createdAt: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  updatedAt?: string | undefined;

  @ApiProperty({
    type: Date,
    required: false,
  })
  deletedAt?: Date | undefined;
}

export class VendorResponseDto implements Partial<RevstackVendorModel> {
  @ApiProperty({
    type: String,
  })
  organizationId: string;

  @ApiProperty({
    type: String,
  })
  name: string;

  @ApiProperty({
    type: String,
  })
  email: string;

  @ApiProperty({
    type: String,
  })
  phone: string;

  @ApiProperty({
    type: String,
  })
  address: string;

  @ApiProperty({
    type: String,
  })
  bankName: string;

  @ApiProperty({
    type: String,
  })
  bankAccount: string;

  @ApiProperty({
    type: String,
  })
  type: 'individual' | 'business';

  @ApiProperty({
    type: String,
  })
  id: string;

  @ApiProperty({
    type: String,
  })
  createdAt: string;

  @ApiProperty({
    type: String,
  })
  updatedAt?: string | undefined;

  @ApiProperty({
    type: Date,
  })
  deletedAt?: Date | undefined;
}

export class ProductResponseDto implements Partial<ProductModel> {
  @ApiProperty({
    type: String,
  })
  organizationId: string;

  @ApiProperty({
    type: String,
  })
  categoryId: string;

  @ApiProperty({
    type: String,
  })
  type: string;

  @ApiProperty({
    type: String,
  })
  inventoryType: string;

  @ApiProperty({
    type: String,
  })
  name: string;

  @ApiProperty({
    type: String,
  })
  description: string;

  @ApiProperty({
    type: String,
  })
  status: string;

  @ApiProperty({
    type: String,
  })
  price: string;

  @ApiProperty({
    type: Number,
  })
  availableQuantity: number;

  @ApiProperty({
    type: Boolean,
  })
  delivered: boolean;

  @ApiProperty({
    type: Boolean,
  })
  isPhysicalProduct: boolean;

  @ApiProperty({
    type: Boolean,
  })
  displayOnShop: boolean;

  @ApiProperty({
    type: [ProductImageModel],
  })
  images: ProductImageModel[];

  @ApiProperty({
    type: [ProductImageModel],
  })
  options: ProductOptionModel[];

  @ApiProperty({
    type: [ProductImageModel],
  })
  variants: ProductVariantModel[];

  @ApiProperty({
    type: [ProductImageModel],
  })
  organization: OrganizationModel;

  @ApiProperty({
    type: Number,
  })
  quantitiesSold: number;

  @ApiProperty({
    type: String,
  })
  id: string;

  @ApiProperty({
    type: String,
  })
  createdAt: string;

  @ApiProperty({
    type: String,
  })
  updatedAt?: string | undefined;

  @ApiProperty({
    type: Date,
  })
  deletedAt?: Date | undefined;
}

export class ProductOrderResponseDto {
  @ApiProperty({ type: String })
  organizationId: string;

  @ApiProperty({ type: String })
  userId: string;

  @ApiProperty({ type: String })
  customerId: string;

  @ApiProperty({ type: String })
  vendorId: string;

  @ApiProperty({ type: String })
  invoiceId: string;

  @ApiProperty({ type: String })
  productId: string;

  @ApiProperty({ type: Number })
  quantity: number;

  @ApiProperty({ type: Number })
  amount: number;

  @ApiProperty({ type: String })
  invoiceItemId: string;

  @ApiProperty({ type: Date })
  deliveryDate: Date;

  @ApiProperty({ enum: OrderStatus, enumName: 'OrderStatus' })
  status: OrderStatus;

  @ApiProperty({ type: InvoiceModel })
  invoice: InvoiceModel;

  @ApiProperty({ type: VendorResponseDto })
  vendor: VendorResponseDto;

  @ApiProperty({ type: ProductResponseDto })
  product: ProductResponseDto;

  @ApiProperty({ type: InvoiceItemsResponseDto })
  invoiceItem: InvoiceItemsResponseDto;

  @ApiProperty({ type: String })
  id: string;

  @ApiProperty({ type: String })
  createdAt: string;

  @ApiProperty({ type: String, required: false })
  updatedAt?: string | undefined;

  @ApiProperty({ type: Date, required: false })
  deletedAt?: Date | undefined;
}
