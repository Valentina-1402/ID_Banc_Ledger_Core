import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateUserDto {
  @IsNotEmpty()
  firstName: string;

  @IsNotEmpty()
  lastName: string;

  @IsNotEmpty()
  isActive: boolean;
}

export class UserDTO {
  @ApiProperty()
  id: string;

  @ApiProperty()
  firstName?: string;

  @ApiProperty()
  lastName?: string;

  @ApiProperty()
  middleName?: string;

  @ApiProperty()
  emailAddress: string;

  @ApiProperty({ type: String })
  createdAt: string;

  @ApiProperty({ type: String })
  updatedAt?: string;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  type: string;

  @ApiProperty()
  sex?: 'male' | 'female' | 'others';

  @ApiProperty()
  idStatus?: boolean;

  @ApiProperty()
  userCode: string;
}
