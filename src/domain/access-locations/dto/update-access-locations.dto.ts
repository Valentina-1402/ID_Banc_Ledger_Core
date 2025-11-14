import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class UpdateAccessLocationDTO {
  @ApiProperty({ example: '3/13 Thomas Drive, Akoka Bariga, Lagos' })
  @IsString()
  @IsNotEmpty()
  name: string;
}
