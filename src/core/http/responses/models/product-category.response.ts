import { ApiProperty } from '@nestjs/swagger';

export class ProductCategoryResponse {
    @ApiProperty({ required: true, type: String })
    id: string;

    @ApiProperty({ required: true, type: String })
    name: string;

    @ApiProperty({ required: true, type: Boolean })
    active: boolean;
}
