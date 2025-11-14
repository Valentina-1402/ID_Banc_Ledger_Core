import { ApiProperty } from "@nestjs/swagger";

export class PaymentLinkResponse {
    @ApiProperty({type: String, example: '61d1d1d1-d1d1-d1d1d1d1d1d1'})
    id: string;
    @ApiProperty({type: String, example: '61d1d1d1-d1d1-d1d1d1d1d1d1'})
    schoolId: string;
    @ApiProperty({type: String, example: 'Payment Link Name'})
    name: string;
    @ApiProperty({type: String, example: 'Payment Link Description'})
    description: string;
    @ApiProperty({type: String})
    sessionId: string;
    @ApiProperty({type: String, example: '61d1d1d1-d1d1-d1d1d1d1d1d1'})
    termId: string;
    @ApiProperty({type: String, isArray: true, example: ['https://example.com/image1.jpg', 'https://example.com/image2.jpg']})
    images: string[];
    @ApiProperty({type: String})
    classroomId: string;
    @ApiProperty({type: String})
    sessionName: string;
    @ApiProperty({type: String})
    classroomName: string;
    @ApiProperty({type: String})
    termName: string;
    @ApiProperty({type: Date})
    createdAt: Date;
}

export class PaymentLinkTransactionSingleResponse {
    @ApiProperty({type: String, })
    id: string;
    @ApiProperty({type: String, })
    schoolId: string;
    @ApiProperty({type: String, })
    paymentLinkId: string;
    @ApiProperty({type: String, })
    orderId: string;
    @ApiProperty({type: String, })
    studentId: string;
    @ApiProperty({type: Number, })
    amountPaid: number;
    @ApiProperty({type: String, })
    walletId: string;
    @ApiProperty({type: String, })
    invoiceId: string;
    @ApiProperty({type: String, })
    familyId?: string;
    @ApiProperty({type: Boolean, })
    isManual: boolean;
    @ApiProperty({type: String, })
    memo: string;
    @ApiProperty({type: String, })
    transactionId: string;
}

export class PaymentLinkTransactionsResponse {
    @ApiProperty({type: PaymentLinkTransactionSingleResponse, isArray: true,})
    list: PaymentLinkTransactionSingleResponse[];
    @ApiProperty({type: Number, example: 1})
    vector: number;
    @ApiProperty({type: Number, example: 1})
    total: number;
}

export class PaymentLinkOrderSingleResponse {
    @ApiProperty({type: String, })
    id: string;
    @ApiProperty({type: String, })
    schoolId: string;
    @ApiProperty({type: String, })
    paymentLinkId: string;
    @ApiProperty({type: String, })
    studentId: string;
    @ApiProperty({type: String, })
    classroomId: string;
    @ApiProperty({type: String, })
    sessionId: string;
    @ApiProperty({type: String, })
    termId: string;
    @ApiProperty({type: String, })
    status: string;
    @ApiProperty({type: Number, })
    amount: number;
    @ApiProperty({type: Object, })
    family: object;
}

export class PaymentLinkOrdersResponse {
    @ApiProperty({type: PaymentLinkOrderSingleResponse, isArray: true,})
    list: PaymentLinkOrderSingleResponse[];
    @ApiProperty({type: Number, example: 1})
    vector: number;
    @ApiProperty({type: Number, example: 1})
    total: number;
}

export class PaymentLinkProductSingleResponse {
    @ApiProperty({type: String, })
    id: string;
    @ApiProperty({type: String, })
    schoolId: string;
    @ApiProperty({type: String, })
    paymentLinkId: string;
    @ApiProperty({type: String, })
    productId: string;
    @ApiProperty({type: String, })
    paymentLinkGroupId?: string;
    @ApiProperty({type: Boolean, })
    isMandatory: boolean;
}

export class PaymentLinkProductsResponse {
    @ApiProperty({type: PaymentLinkProductSingleResponse, isArray: true,})
    list: PaymentLinkProductSingleResponse[];
    @ApiProperty({type: Number, example: 1})
    vector: number;
    @ApiProperty({type: Number, example: 1})
    total: number;
}