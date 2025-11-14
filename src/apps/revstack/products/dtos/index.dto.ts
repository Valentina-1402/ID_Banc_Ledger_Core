import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsString } from 'class-validator';
import { CreateProductDto } from 'src/domain/product/dto/product.dto';

export class CreateRevstackProduct extends CreateProductDto {
  @ApiProperty({ type: String })
  @IsString()
  @IsNotEmpty()
  vendorId: string;
}

export class CreateRevstackProductOptionDto {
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

export class UpdateRevstackProductOptionDto {
  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  productOptionId: string;

  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  name: string;
}
