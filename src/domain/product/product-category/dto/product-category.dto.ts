import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class CreateProductCategoryPayload {
  @ApiProperty({ example: 'phone' })
  @IsString()
  name: string;
}

export class UpdateProductCategoryPayload {
  @ApiProperty({ example: 'phone', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ example: false, required: false })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

export class QueryProductCategoryDto {
  @ApiProperty({ example: 'phone', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ example: false, required: false })
  @IsOptional()
  //   @IsBoolean()
  active?: boolean;
}
