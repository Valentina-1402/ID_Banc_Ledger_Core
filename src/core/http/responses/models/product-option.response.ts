import { ApiProperty } from '@nestjs/swagger';
import { ProductOptionValueResponse } from './product-option-value.response';

export class ProductOptionResponse {
    @ApiProperty({ required: true, type: String })
    id: string;

    @ApiProperty({ required: true, type: String })
    name: string;

    @ApiProperty({ required: false, type: Array<ProductOptionValueResponse> })
    optionValues: ProductOptionValueResponse[];
}
