import { ApiProperty } from '@nestjs/swagger';
import {
  CustomerTypes,
  InvoiceTypes,
} from 'src/domain/invoice/invoice.service';
import { OrganizationResponse } from './organization.response';

export class InvoiceNumberResponse {
  @ApiProperty({ type: String, example: 'A76A343307' })
  invoiceNumber: string;
}

export class InvoiceStatusResponse {
  @ApiProperty({ type: String, example: 'Overdue' })
  name: string;
}

export class InvoiceTaxDiscountResponse {
  @ApiProperty({
    type: String,
    example: 'f13b322b-f11f-4623-8a48-40d155eeffe7',
  })
  id: string;

  @ApiProperty({ type: String, example: 'VAT' })
  name: string;

  @ApiProperty({ type: Number, example: 5 })
  value: number;

  @ApiProperty({ type: String, examples: ['flat', 'percentage'] })
  valueType: string;
}

export class DeleteTaxDiscountResponse {
  @ApiProperty({ type: Boolean, example: true })
  deleted: boolean;
}

export class InvoiceDiscountResponse {
  @ApiProperty({
    type: String,
    example: '8d94a10a-0744-4dcc-a99a-3869277d87b9',
  })
  id: string;

  @ApiProperty({ type: String, example: 'Valentine Promo' })
  discountName: string;

  @ApiProperty({ type: Number, example: 5 })
  discountValue: number;
}

export class DeleteDiscountResponse {
  @ApiProperty({ type: Boolean, example: true })
  deleted: boolean;
}

export class InvoiceCommentResponse {
  @ApiProperty({ type: String })
  id: string;

  @ApiProperty({ type: String, example: 'Thank you for shopping with us' })
  comment: string;
}

export class InvoiceItemResponse {
  @ApiProperty({ type: String })
  id: string;

  @ApiProperty({ type: String, description: 'This can be "A pencil"' })
  details: string;

  @ApiProperty({ type: Number, example: 1 })
  quantity: number;

  @ApiProperty({ type: InvoiceTaxDiscountResponse })
  tax: InvoiceTaxDiscountResponse;

  @ApiProperty({ type: InvoiceDiscountResponse })
  discount: InvoiceDiscountResponse;

  @ApiProperty({ type: Number, example: 7000 })
  rate: number;

  @ApiProperty({ type: String, example: 7000 })
  subTotal: number;
}

export class InvoiceCustomerResponse {
  @ApiProperty({ type: String })
  id: string;

  @ApiProperty({ type: String })
  name: string;

  @ApiProperty({ type: String })
  address: string;

  @ApiProperty({ type: String })
  email: string;

  @ApiProperty({ type: String, examples: CustomerTypes })
  type: string;
}

export class InvoiceResponse {
  @ApiProperty({ type: String })
  id: string;

  @ApiProperty({ type: String })
  appId: string;

  @ApiProperty({ type: String, examples: InvoiceTypes })
  type: string;

  @ApiProperty({ type: InvoiceStatusResponse })
  status: InvoiceStatusResponse;

  @ApiProperty({
    type: InvoiceCustomerResponse,
    description: 'This field only become avaliable if issued to a customer',
  })
  customer: InvoiceCustomerResponse;

  @ApiProperty({ type: OrganizationResponse })
  organization: OrganizationResponse;

  @ApiProperty({ type: String })
  invoiceNumber: string;

  @ApiProperty({ type: String })
  invoiceTerm: string;

  @ApiProperty({ type: String })
  subject: string;

  @ApiProperty({ type: Date })
  invoiceDate: Date;

  @ApiProperty({ type: Date })
  dueDate: Date;

  @ApiProperty({ type: InvoiceTaxDiscountResponse })
  overallTax: InvoiceTaxDiscountResponse;

  @ApiProperty({ type: InvoiceTaxDiscountResponse })
  overallDiscount: InvoiceTaxDiscountResponse;

  @ApiProperty({ type: InvoiceItemResponse })
  items: InvoiceItemResponse[];

  @ApiProperty({ type: InvoiceCommentResponse })
  comments: InvoiceCommentResponse[];

  @ApiProperty({ type: Number, example: 7200 })
  total: number;

  @ApiProperty({ type: Number, example: 7000 })
  subTotal: number;

  @ApiProperty({ type: Number, example: 200 })
  tax: number;

  @ApiProperty({ type: Number })
  discount: number;
}

export class InvoiceLinkResponse {
  @ApiProperty({ type: String })
  link: string;
}

export class InvoiceActivityResponse {
  @ApiProperty({ type: String })
  id: string;

  @ApiProperty({ type: String })
  activity: string;
}
