import { ApiProperty } from '@nestjs/swagger';

export class ProductImageUploadResponse {
    @ApiProperty({ type: String })
    url: string;
}
