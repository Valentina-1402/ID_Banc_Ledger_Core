import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class createRevstackUserDTO {
  @ApiProperty({ required: true, type: String, example: 'John' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ required: true, type: String, example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ required: true, type: String, example: 'doe@gmail.com' })
  @IsString()
  @IsNotEmpty()
  emailAddress: string;

  @ApiProperty({ required: true, type: String, example: '12gdft6222' })
  @IsString()
  @IsNotEmpty()
  password: string;

  @ApiProperty({ required: true, type: String, example: '09036452822' })
  @IsString()
  @IsNotEmpty()
  phoneNumber: string;
}

export class createRevstackUserResponseDTO {
  @ApiProperty({ required: true, type: String, example: 'John' })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ required: true, type: String, example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ required: true, type: String, example: 'doe@gmail.com' })
  @IsString()
  @IsNotEmpty()
  accessToken: string;

  @ApiProperty({ required: true, type: String, example: '12gdft6222' })
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}

export class UpdateRevstackUserDTO {
  @ApiProperty({ required: false, type: String, example: 'John' })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiProperty({ required: false, type: String, example: 'Doe' })
  @IsString()
  @IsOptional()
  lastName?: string;

  @ApiProperty({ required: false, type: String, example: '09036452822' })
  @IsString()
  @IsOptional()
  phoneNumber?: string;
}

export class UpdateRevstackUserPasswordDTO {
  @ApiProperty({ required: true, type: String, example: 'email' })
  @IsString()
  @IsNotEmpty()
  emailAddress: string;

  @ApiProperty({ required: true, type: String, example: 'password' })
  @IsString()
  @IsNotEmpty()
  newPassword: string;
}
