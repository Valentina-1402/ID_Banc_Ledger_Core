import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class GenerateApiKeyDTO {
  @ApiProperty({ example: 'Helproute API' })
  @IsString()
  @IsNotEmpty()
  app_name: string;

  @ApiProperty({ example: 'Kinsley Ogbonna' })
  @IsString()
  @IsNotEmpty()
  deveoper_fullname: string;

  @ApiProperty({ example: 'kingsley@schoolable.com' })
  @IsString()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'password' })
  @IsString()
  @IsNotEmpty()
  password: string;
}
