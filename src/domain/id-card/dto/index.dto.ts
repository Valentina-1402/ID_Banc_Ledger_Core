import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateIdCardDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String })
  schoolName: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  schoolLogo?: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String })
  studentName: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String })
  studentGender: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String })
  studentPicture: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  colorCode?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false, description: 'Optional littleUserId to get card PAN' })
  littleUserId?: string;
}

export class UploadStringHtmlPayload {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String })
  htmlString: string;
}
