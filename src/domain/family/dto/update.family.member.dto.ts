import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateFamilyMemberDto {
  @ApiProperty({ type: String, required: true })
  @IsString()
  @IsNotEmpty()
  familyId: string;

  @ApiProperty({ type: String, required: false })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiProperty({ type: String, required: false })
  @IsString()
  @IsOptional()
  lastName?: string;

  @ApiProperty({ type: Number, required: false })
  @IsNumber()
  @IsOptional()
  age?: number;

  @ApiProperty({
    type: String,
    required: false,
    example: '8d8f2ce4-06b7-41d3-a6e9-7f2f262dfc10',
    description: 'ID should be gotten from getUserTypes family endpoint',
  })
  @IsString()
  @IsOptional()
  userTypeId?: string;
}
