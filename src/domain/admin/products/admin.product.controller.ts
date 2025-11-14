import {
    ApiBasicAuth,
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { AdminProductService } from './admin.product.service';
import { Controller, Get, Param, UseFilters } from '@nestjs/common';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { ProductResponse } from 'src/core/http/responses/models/product.response';
import { successResponse } from 'src/core/http/responses/common.response';

@ApiTags('product admin')
@Controller('admin/product')
@ApiBearerAuth()
@ApiBasicAuth()
@UseFilters(BaseAppExceptionsFilter)
export class AdminProductController {
    constructor(private readonly adminProductService: AdminProductService) { }

    @ApiOperation({
        description: 'Admin list all products.',
    })
    @ApiResponse({
        type: [ProductResponse],
        description: 'Admin list all products response.',
    })
    @Get()
    async listProducts() {
        const products = await this.adminProductService.listProducts();
        return successResponse(products);
    }

    @ApiOperation({
        description: 'Admin list an organization products.',
    })
    @ApiResponse({
        type: [ProductResponse],
        description: 'Admin list an organization products response.',
    })
    @Get('organization/:organizationId')
    async listOrganizationProducts(
        @Param('organizationId') organizationId: string,
    ) {
        const products = await this.adminProductService.listOrganizationProducts(
            organizationId,
        );
        return successResponse(products);
    }

    @ApiOperation({
        description: 'Admin get product by id.',
    })
    @ApiResponse({
        type: ProductResponse,
        description: 'Admin get product by id response.',
    })
    @Get(':productId')
    async getProductById(@Param('productId') productId: string) {
        const product = await this.adminProductService.getProductById(productId);
        return successResponse(product);
    }
}
