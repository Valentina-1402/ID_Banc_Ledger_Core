import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';

export class Media {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  fileType?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  file?: string;
}

export class CreateFormProgressDto {
  @ApiProperty({
    required: true,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  formName: string;

  @ApiPropertyOptional({
    required: true,
    type: Number,
  })
  @IsNumber()
  @IsNotEmpty()
  progress: number;

  @ApiProperty({
    required: true,
    type: Object,
  })
  @IsObject()
  @IsNotEmpty()
  data: JSON;

  @ApiProperty({
    required: false,
    type: Media,
    isArray: true,
  })
  @Type(() => Media)
  @IsArray()
  @IsOptional()
  media: Array<Media>;

  @ApiProperty({
    required: true,
    type: String,
  })
  @IsString()
  @IsOptional()
  organizationId: string;
}

export class GetFormProgressQuery {
  @ApiProperty({
    required: true,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  formName: string;
}
