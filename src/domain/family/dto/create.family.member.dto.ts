import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateFamilyMemberDto {
  @ApiProperty({ type: String, required: true })
  @IsString()
  @IsNotEmpty()
  familyId: string;

  @ApiProperty({ type: String, required: true })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ type: String, required: true })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ type: Number, required: true })
  @IsNumber()
  @IsNotEmpty()
  age: number;

  @ApiProperty({
    type: String,
    required: true,
    example: '8d8f2ce4-06b7-41d3-a6e9-7f2f262dfc10',
    description: 'ID should be gotten from getUserTypes family endpoint',
  })
  @IsString()
  @IsNotEmpty()
  userTypeId: string;
}

export class AddFamilyMemberByUserDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: true })
  familyId: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: true })
  userId: string;
}
