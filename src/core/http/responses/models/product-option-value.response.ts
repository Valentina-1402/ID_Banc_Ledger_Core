import { ApiProperty } from '@nestjs/swagger';

export class ProductOptionValueResponse {
    @ApiProperty({ required: true, type: String })
    id: string;

    @ApiProperty({ required: true, type: String })
    name: string;
}
