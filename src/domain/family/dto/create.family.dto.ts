import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateFamilyDto {
  @ApiProperty({ type: String, required: true })
  @IsString()
  @IsNotEmpty()
  familyName: string;

  @ApiProperty({ type: String, required: true })
  @IsString()
  @IsNotEmpty()
  familyDescription: string;

  @ApiProperty({
    type: String,
    required: false,
    description:
      'This is only required for services that are not requesting directly from the controller.',
  })
  @IsString()
  @IsOptional()
  userId?: string;
}
