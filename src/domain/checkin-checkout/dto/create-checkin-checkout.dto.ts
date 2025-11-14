import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateCheckInCheckOutDTO {
  @ApiProperty({
    required: true,
    type: String,
    example: 'check-in',
  })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({
    required: true,
    type: String,
    example: '1a503c96-eba2-4fed-9190-32d338fcd315',
  })
  @IsString()
  @IsNotEmpty()
  accessLocationId: string;

  // @ApiProperty({
  //   required: true,
  //   type: String,
  //   example: '64, Adewunmi Johnsone, Lagos, Nigeria',
  // })
  // @IsString()
  // @IsNotEmpty()
  // accessLocationName: string;

  @ApiProperty({
    required: true,
    type: String,
    example: 'little_app | revstack_app',
  })
  appId?: string;

  @ApiProperty({
    required: true,
    type: String,
    example: '560b46b4-ff42-434a-9f56-88029bdf37bf',
  })
  @IsString()
  @IsNotEmpty()
  userId: string;

  // @ApiProperty({
  //   required: true,
  //   type: String,
  //   example: 'Victor Cap',
  // })
  // @IsString()
  // @IsNotEmpty()
  // userName: string;

  @ApiProperty({
    required: true,
    type: String,
    example: '1a503c96-eba2-4fed-9190-32d338fcd315',
  })
  @IsString()
  @IsNotEmpty()
  organizationId: string;

  // @ApiProperty({
  //   required: true,
  //   type: String,
  //   example: 'Renegade Ventures',
  // })
  // @IsString()
  // @IsNotEmpty()
  // organizationName: string;
}
