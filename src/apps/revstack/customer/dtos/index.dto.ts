/* eslint-disable @typescript-eslint/no-explicit-any */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CustomerDto {
  @ApiProperty({
    type: String,
  })
  id: string;

  @ApiProperty({
    type: String,
  })
  organizationId: string;

  @ApiProperty({
    type: String,
  })
  groupId: string;

  @ApiProperty({
    type: String,
  })
  type: 'individual' | 'business';

  @ApiProperty({
    type: String,
  })
  name: string;

  @ApiProperty({
    type: String,
  })
  email: string;

  @ApiProperty({
    type: String,
  })
  phone: string;

  @ApiProperty({
    type: String,
  })
  createdAt: string;

  @ApiProperty({
    type: String,
  })
  updatedAt?: string;

  @ApiProperty({
    type: String,
  })
  deletedAt?: Date;

  @ApiProperty({
    type: Object,
    required: false,
    isArray: true,
  })
  cards?: object[];
}

export class CustomerWalletResponseDto {
  @ApiProperty({
    type: String,
  })
  accountNumber: string;

  @ApiProperty({
    type: String,
  })
  accountName: string;

  @ApiProperty({
    type: String,
  })
  currency: string;

  @ApiProperty({
    type: String,
  })
  ledgerAccountNumber: string;

  @ApiProperty({
    type: Number,
  })
  balance: number;

  @ApiProperty({
    type: String,
  })
  walletId: string;

  @ApiProperty({
    type: String,
  })
  ownerId: string;

  @ApiProperty({
    type: String,
  })
  walletProviders: string;

  @ApiProperty({
    type: String,
  })
  createdAt: string;

  @ApiProperty({
    type: String,
  })
  status: string;

  @ApiProperty({
    type: String,
  })
  organizationId: string;

  @ApiProperty({
    type: String,
  })
  tag: string;

  @ApiProperty({
    type: String,
  })
  customerWalletId: string;

  @ApiProperty({
    type: String,
  })
  customerId: string;

  @ApiProperty({
    type: String,
  })
  nubanAccountNumber: string;

  @ApiProperty({
    type: String,
  })
  userId: string;

  @ApiProperty({
    type: String,
  })
  owner: string;
}

export class CreateCustomerDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  groupId?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  locationOrganizationId?: string;

  @ApiProperty({
    examples: ['individual', 'business'],
  })
  @IsEnum(['individual', 'business'])
  @IsNotEmpty()
  type: 'individual' | 'business';

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  email: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({
    examples: ['male', 'female'],
  })
  @IsEnum(['male', 'female'])
  @IsOptional()
  gender: 'male' | 'female';

  @ApiPropertyOptional({ required: false, type: String })
  @IsString()
  @IsOptional()
  bvn?: string;

  @ApiPropertyOptional({ required: false, type: String })
  @IsString()
  @IsOptional()
  nin?: string;
}

export class UpdateCustomerDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  groupId?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  locationId?: string;

  @ApiPropertyOptional()
  @IsEnum(['individual', 'business'])
  @IsOptional()
  type?: 'individual' | 'business';

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  phone?: string;
}

export class CreateCustomerWalletDto {
  @ApiProperty()
  @IsString()
  customerId: string;
}

export class UpdateCustomerWalletDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  accountName?: string;

  @ApiPropertyOptional()
  @IsEnum(['customer', 'organization'])
  @IsOptional()
  owner?: 'customer' | 'organization';
}

export class ConnectWalletDto {
  @ApiProperty()
  @IsString()
  cardId: string;

  @ApiProperty()
  @IsString()
  walletId: string;
}

export class DisConnectWalletDto {
  @ApiProperty()
  @IsString()
  cardId: string;

  @ApiProperty()
  @IsString()
  customerId: string;
}

export class ChargeCustomerCard {
  @ApiProperty()
  @IsString()
  cardId: string;

  @ApiProperty()
  @IsNumber()
  amount: number;

  @ApiProperty()
  @IsString()
  eposTerminalId: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  memo?: string;

  @ApiProperty()
  @IsString()
  transactionPin: string;

  @ApiProperty()
  @IsString()
  userId: string;

  @ApiProperty()
  @IsString()
  customerId: string;

  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  percentageDiscount?: number;
}

export class CommentResponse {
  @ApiProperty({ type: String })
  id: string;

  @ApiProperty({ type: String })
  comment: string;
}

export class CustomerInvoiceResponseDto {
  @ApiProperty({ type: String })
  id: string;

  @ApiProperty({ type: String })
  appId: string;

  @ApiProperty({ type: String })
  type: string;

  @ApiProperty({ type: String })
  status: string;

  @ApiProperty({ type: Object })
  customer: any;

  @ApiProperty({ type: Object })
  organization: any;

  @ApiProperty({ type: Boolean })
  issued: boolean;

  @ApiProperty({ type: String })
  invoiceNumber: string;

  @ApiProperty({ type: String })
  subject: string;

  @ApiProperty({ type: Date })
  invoiceDate: Date;

  @ApiProperty({ type: Date })
  dueDate: Date;

  @ApiProperty({ type: String })
  invoiceTerm: string;

  @ApiProperty({ type: Object })
  overallTax: object;

  @ApiProperty({ type: Object })
  overallDiscount: object;

  @ApiProperty({ type: [Object] })
  items: any[];

  @ApiProperty({ type: String })
  profileName: string;

  @ApiProperty({ type: Boolean })
  neverExpires: boolean;

  @ApiProperty({ type: Number })
  recurringStartDate: number;

  @ApiProperty({ type: Number })
  recurringEndDate: number;

  @ApiProperty({ type: Number })
  repeatEvery: number;

  @ApiProperty({ type: String })
  repeatPeriod: string;

  @ApiProperty({ type: [CommentResponse] })
  comments: CommentResponse[];

  @ApiProperty({ type: Number })
  tax?: number;

  @ApiProperty({ type: Number })
  total?: number;

  @ApiProperty({ type: Number })
  subTotal?: number;

  @ApiProperty({ type: Number })
  discount?: number;
}

export class AssignCardToCustomerDto {
  @ApiProperty({ type: String })
  cardPan: string;

  @ApiProperty({ type: String })
  organizationId: string;

  @ApiProperty({ type: String })
  userId: string;

  @ApiProperty({ type: String })
  walletId: string;
}

export class RegisterRevstackCustomerDto {
  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  userId?: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsOptional()
  cardPan?: string;

  @ApiProperty({
    examples: ['male', 'female'],
  })
  @IsEnum(['male', 'female'])
  @IsNotEmpty()
  gender: 'male' | 'female';

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  firstname?: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  lastname?: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ required: false, type: String })
  @IsString()
  @IsOptional()
  phone?: string;
}

export class DebitCustomerAccountDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: true })
  customerId: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: true })
  walletId: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: true })
  organizationId: string;

  @IsNotEmpty()
  @IsNumber()
  @ApiProperty({ type: Number, required: true })
  amount: number;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  reference?: string;
}

export class CreatePublicRevstackCustomerDto {
  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  locationOrganizationId?: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  userId?: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  firstname?: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  lastname?: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ required: false, type: String })
  @IsString()
  @IsOptional()
  phone?: string;
  
  @ApiPropertyOptional({ required: false, type: String })
  @IsString()
  @IsOptional()
  bvn?: string;

  @ApiPropertyOptional({ required: false, type: String })
  @IsString()
  @IsOptional()
  nin?: string;
}

export class CreatePublicRevstackCustomerWithWalletDto {
  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  firstname: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  lastname: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsOptional()
  email: string;

  @ApiPropertyOptional({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiPropertyOptional({ required: true, type: String })
  @IsNotEmpty()
  @MaxLength(4, { message: 'pin must be 4 characters' })
  pin: string;

  @ApiProperty({
    examples: ['male', 'female'],
  })
  @IsEnum(['male', 'female'])
  @IsOptional()
  gender: 'male' | 'female';

   
  @ApiPropertyOptional({ required: false, type: String })
  @IsString()
  @IsOptional()
  bvn?: string;

  @ApiPropertyOptional({ required: false, type: String })
  @IsString()
  @IsOptional()
  nin?: string;

  @ApiPropertyOptional({ required: false, type: String })
  @IsString()
  @IsOptional()
  locationOrganizationId?: string;
}

export class RevstackBusinessWalletWithdrawalDto {
  @ApiPropertyOptional({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  pin: string;

  @ApiPropertyOptional({ required: true, type: Number })
  @IsNumber()
  @IsNotEmpty()
  amount: number;

  @ApiPropertyOptional({ required: false, type: String })
  @IsString()
  @IsOptional()
  remark?: string;

  @ApiPropertyOptional({ required: false, type: String })
  @IsString()
  @IsOptional()
  reference?: string;
}

export class AssignCardToCustomerByEmailDto {
  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ required: false, type: String })
  @IsString()
  @IsOptional()
  cardPan: string;
}

export class CreatePublicRevstackOrganizationWebhookDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  callbackUrl: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  secretKey: string;
}

export class UpdatePublicRevstackOrganizationWebhookDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  callbackUrl: string;
}