import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsBoolean, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { PaginationQueryDto } from "src/core/utils/paginator/query-dto";

export class CreatePaymentLinkDto {
    @IsNotEmpty()
    @IsString()
    @ApiProperty({ example: 'Payment Link Name', description: 'Name of the payment link', type: String })
    name: string;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ example: 'Payment Link Description', description: 'Description of the payment link', type: String })
    description: string;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'Session ID of the school'})
    sessionId: string;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'Term ID for that session'})
    termId: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, description: 'Classroom ID for that school', required: false })
    classroomId?: string;
}

export class UpdatePaymentLinkDto {
    @IsOptional()
    @IsString()
    @ApiProperty({ example: 'Payment Link Name', description: 'Name of the payment link', type: String, required: false })
    name?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ example: 'Payment Link Description', description: 'Description of the payment link', type: String, required: false })
    description?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, description: 'Session ID of the school', required: false })
    sessionId?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, description: 'Term ID for that session', required: false })
    termId?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, description: 'Classroom ID for that school', required: false })
    classroomId?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, description: 'Payment link status', required: false, enum: ['active', 'inactive'] })
    status?: string;
}

export class CreatePaymentLinkGroupDto {
    @IsNotEmpty()
    @IsString()
    @ApiProperty({ example: 'Payment Link Name', description: 'Name of the payment link group', type: String })
    name: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ example: 'Payment Link Description', description: 'Description of the payment link group', type: String, required: false })
    description?: string;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'Payment Link ID for that group'})
    paymentLinkId: string;
}

export class CreatePaymentLinkProductDto {
    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'Payment Link ID for that group'})
    paymentLinkId: string;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'Product ID on core'})
    productId: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, description: 'Payment Link Group ID', required: false})
    paymentLinkGroupId?: string;

    @IsOptional()
    @IsBoolean()
    @ApiProperty({ type: Boolean, description: 'Should the product be mandatory?', required: false})
    isMandatory?: boolean;
}

export class UpdatePaymentLinkProductDto {
    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, description: 'Payment Link ID for that group', required: false})
    paymentLinkId?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, description: 'Product ID on core', required: false})
    productId?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, description: 'Payment Link Group ID', required: false})
    paymentLinkGroupId?: string;

    @IsOptional()
    @IsBoolean()
    @ApiProperty({ type: Boolean, description: 'Should the product be mandatory?', required: false})
    isMandatory?: boolean;
}

export class AttachPaymentLinkToLittleOrgDto {
    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'Payment Link ID', required: true})
    paymentLinkId: string;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'Little Org ID', required: true})
    littleOrgId: string;
}

export class CreatePaymentLinkOrderDto {
    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'Payment Link ID', required: true})
    paymentLinkId: string;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'Student ID', required: true})
    studentId: string;

    @IsOptional()
    @IsArray()
    @ApiProperty({ type: String, description: 'Optional payment link products IDS', required: false, isArray: true})
    products?: string[];
}

export class ChangePaymentLinkOrderStatusDto {
    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'Payment Link Order ID', required: true})
    orderId: string;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'Order Status', required: true, enum: ['paid', 'cancelled', 'pending', 'delivered']})
    status: string;
}

export class ChargePaymentLinkOrderDto {
    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'Payment Link Order ID', required: true})
    orderId: string;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'Wallet ID of the child, family, who paid for the order', required: true})
    walletId: string;
}

export class FetchSchoolPaymentLinksDto extends PaginationQueryDto {
    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, required: false })
    sessionId?: string;
  
    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, required: false })
    termId?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, required: false })
    classroomId?: string;
}

export class FetchSchoolPaymentLinkProductGroupsDto extends PaginationQueryDto {
    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, required: false })
    paymentLinkId?: string;
}

export class FetchSchoolPaymentLinkProductsDto extends PaginationQueryDto {
    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, required: true })
    paymentLinkId: string;
  
    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, required: false, enum: ['yes', 'no'] })
    isMandatory?: string;
}

export class FetchSchoolPaymentLinkOrdersDto extends PaginationQueryDto {
    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, required: true })
    paymentLinkId: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, required: false })
    sessionId?: string;
  
    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, required: false })
    termId?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, required: false })
    classroomId?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, required: false, enum: ['paid', 'cancelled', 'pending'] })
    status?: string;
}

export class FetchSchoolPaymentLinkTransactionsDto extends PaginationQueryDto {
    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, required: false })
    orderId?: string;
}