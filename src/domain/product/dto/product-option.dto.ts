import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsString } from 'class-validator';

export class CreateProductOptionDto {
  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  productId: string;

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

export class UpdateProductOptionDto {
  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  productOptionId: string;

  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  name: string;
}
export class AddProductOptionValuesDto {
  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  productOptionId: string;

  @ApiProperty({ type: Array<string>, isArray: true })
  @IsNotEmpty()
  @IsString({ each: true })
  @IsArray()
  names: string[];
}

export class UpdateProductOptionValueDto {
  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  productOptionValueId: string;

  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  name: string;
}
