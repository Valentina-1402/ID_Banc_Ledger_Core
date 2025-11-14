import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Express } from 'express';

export class FileUploadDto {
  @ApiProperty({ type: 'string', format: 'binary' })
  @IsNotEmpty({ message: 'Please upload a file' })
  file: Express.Multer.File;
}

export class ImageUploadDto {
  @ApiProperty({ type: 'string', format: 'binary' })
  @IsNotEmpty({ message: 'Please upload a file' })
  image: Express.Multer.File;
}

export class CardFileUploadDto {
  @ApiProperty({ type: 'string', format: 'binary', required: true })
  file: Express.Multer.File;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  organizationId?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  cardScheme?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  issuer?: string;
}

export class UploadStringHtmlPayload {
  @ApiProperty({ required: false, type: String })
  htmlString!: string;

  @ApiProperty({ required: false, type: String })
  format?: string;

  @ApiProperty({ required: false, type: String })
  bottom?: string;

  @ApiProperty({ required: false, type: String })
  left?: string;

  @ApiProperty({ required: false, type: String })
  right?: string;

  @ApiProperty({ required: false, type: String })
  top?: string;
}

export class PosFileUploadDto {
  @ApiProperty({ type: 'string', format: 'binary', required: true })
  file: Express.Multer.File;
}
