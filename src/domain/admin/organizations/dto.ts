import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';
import { LITTLE_APP_SCHOOL_ESTIMATED_POPULATION } from 'src/core/types/enums/little.app.enums';
import { UpdateOrganizationDto } from 'src/domain/organization/dto/organization.dto';

export class SchoolOwnerDto {
  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  emailAddress: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  firstName: string;
}

export class CreateSchoolOnLittleDto {
  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  size?: string;

  @ApiProperty({ required: false, type: String })
  ownerId?: string;

  @ApiProperty({ required: false, type: () => SchoolOwnerDto })
  ownerDetail?: SchoolOwnerDto;

  @ApiProperty({ required: true, type: Boolean })
  @IsBoolean()
  @IsNotEmpty()
  enablePocketMony: boolean;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  website: string;

  @ApiProperty({ type: String })
  @IsString()
  schoolType: string;

  @ApiProperty({
    required: false,
    enum: LITTLE_APP_SCHOOL_ESTIMATED_POPULATION,
  })
  @IsString()
  @IsOptional()
  estimatedPopulation: LITTLE_APP_SCHOOL_ESTIMATED_POPULATION;
}
