import { ApiProperty } from '@nestjs/swagger';

export class DocumentUploadDto {
  @ApiProperty({ format: 'binary', required: true, type: 'string' })
  file: Express.Multer.File | any;
}
