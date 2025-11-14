import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class createAccessLocationDTO {
  @ApiProperty({ example: '64, Adewunmi Johnsone, Lagos, Nigeria' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: '1a503c96-eba2-4fed-9190-32d338fcd315' })
  @IsString()
  @IsNotEmpty()
  businessId: string;
}
