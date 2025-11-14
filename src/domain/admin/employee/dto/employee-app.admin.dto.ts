import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEmail, IsOptional } from 'class-validator';

export class UpdatePayrollAppDto {
  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: 'FlutterWave Inc' })
  appName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  description?: string;

  @IsEmail()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: 'hello@email.com' })
  email?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: '09011221122' })
  phone?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: 'house 10 alien street kolawole',
  })
  address?: string;
}

export class UpdatePayrollAppDtoWithLogoDto extends UpdatePayrollAppDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Image file to upload',
    required: false,
  })
  @IsOptional()
  logo?: any;
}
