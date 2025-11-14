import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class KycGenerateApiKeyDTO {
  @ApiProperty({ example: 'Helproute API' })
  @IsString()
  @IsNotEmpty()
  appName: string;

  @ApiProperty({ example: 'Kinsley Ogbonna' })
  @IsString()
  @IsNotEmpty()
  deveoperFullname: string;

  @ApiProperty({ example: 'kingsley@schoolable.com' })
  @IsString()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'password' })
  @IsString()
  @IsNotEmpty()
  password: string;
}
