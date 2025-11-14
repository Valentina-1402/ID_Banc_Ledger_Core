import { ApiProperty } from '@nestjs/swagger';

export class DownloadDocumentDto {
  @ApiProperty({
    type: String,
    description: 'file name gotten from the upload document endpoint',
  })
  fileName: string;
}
