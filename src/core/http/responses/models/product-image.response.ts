import { ApiProperty } from '@nestjs/swagger';

export class ProductImageResponse {
    @ApiProperty({ required: true, type: String })
    id: string;

    @ApiProperty({ required: true, type: String })
    url: string;
}
