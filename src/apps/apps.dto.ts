import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class AppDto {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: String })
  name: string;

  @ApiProperty({ required: false, type: String })
  description?: string;

  @ApiProperty({ required: false, type: String })
  status: string;
}

export class CreateAppDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  name: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  description?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  label: string;
}

export class UpdateAppResponse {
  @ApiProperty({ required: true, type: () => AppDto })
  app: AppDto[];
}

export class UpdateAppDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  appId: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  name?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  description?: string;
}

export class CreateAppResponse {
  @ApiProperty({ required: true, type: () => AppDto })
  app: AppDto;
}

export class ListAppsResponse {
  @ApiProperty({ required: true, isArray: true, type: () => AppDto })
  apps: AppDto[];
}

export class GetAppByIdResponse {
  @ApiProperty({ required: true, type: () => AppDto })
  app: AppDto;
}

export class GetAppByLabelResponse {
  @ApiProperty({ required: true, type: () => AppDto })
  app: AppDto;
}
