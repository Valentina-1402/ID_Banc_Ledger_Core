/* eslint-disable @typescript-eslint/no-explicit-any */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

interface ListWalletTransactionRepresentationResponse {
  data: WalletTransactionRepresentation[];
  total: number;
  totalRecords: number;
  page: number;
}

export class AccountRepresentation {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  accountNumber: string;
}

export class WalletTransactionRepresentation {
  @ApiProperty()
  id: string;

  @ApiProperty()
  amount: number;

  @ApiProperty()
  type: string;

  @ApiPropertyOptional()
  memo?: string;

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  paymentMethod: string;

  @ApiProperty()
  status: string;

  @ApiPropertyOptional({ type: () => AccountRepresentation })
  toAccount?: AccountRepresentation;

  @ApiPropertyOptional({ type: () => AccountRepresentation })
  fromAccount?: AccountRepresentation;

  @ApiProperty()
  customerName: string;

  @ApiPropertyOptional()
  clientRef?: string;

  @ApiPropertyOptional()
  chargeTxId?: string;

  @ApiPropertyOptional()
  organizationId?: string;

  @ApiPropertyOptional()
  shortTxRef?: string;

  @ApiPropertyOptional()
  reversedTxId?: string;

  @ApiPropertyOptional()
  txMetaData?: any;

  @ApiPropertyOptional()
  callbackMetaData?: any;

  @ApiPropertyOptional()
  sessionId?: string;
}

export class ListWalletTransactionRepresentationResponseDto {
  @ApiProperty({ type: [WalletTransactionRepresentation] })
  data: WalletTransactionRepresentation[];

  @ApiProperty({ type: Number })
  total: number;

  @ApiProperty({ type: Number })
  totalRecords: number;

  @ApiProperty({ type: Number })
  page: number;

  constructor(data: ListWalletTransactionRepresentationResponse) {
    this.data = data.data;
    this.total = data.total;
    this.totalRecords = data.totalRecords;
    this.page = data.page;
  }
}

export class WalletTransactionMetrics {

  @ApiProperty({ type: String })
  count: string;

  @ApiProperty({ type: Number })
  volume: number;

}
export class RevstackCreateWehookDto {
  // @ApiProperty({
  //   type: 'string',
  // })
  // @IsNotEmpty()
  // appId: string;

  // @ApiProperty({
  //   type: 'string',
  // })
  // @IsNotEmpty()
  // organizationId: string;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  webhookName: string;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  callbackUrl: string;

  // @ApiProperty({
  //   type: 'string',
  // })
  // @IsNotEmpty()
  // secretKey: string;
}
export class RevstackWebhookResponseDto {
  @ApiProperty({
    type: 'string',
  })
  secretKey: string;
}

export class RevstackUpdateWehookUrlDto {
  // @ApiProperty({
  //   type: 'string',
  // })
  // @IsNotEmpty()
  // appId: string;

  // @ApiProperty({
  //   type: 'string',
  // })
  // @IsNotEmpty()
  // organizationId: string;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  callbackUrl: string;

  // @ApiProperty({
  //   type: 'string',
  // })
  // @IsNotEmpty()
  // hash: string;
}

export class RevstackUpdateWebhookResponseDto {
  @ApiProperty({
    type: 'string',
  })
  message: string;
}

export class UpdateRevstackBusinessBankAccountDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  accountId: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, type: String })
  accountName?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, type: String })
  accountNumber?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, type: String })
  bankCode?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, type: String })
  bankName?: string;
}

export class CreateRevstackBusinessBankAccountDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  accountName: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  accountNumber: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  bankName: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, type: String })
  bankCode?: string;
}

export class RevstackBusinessBankAccountDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  accountId: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  otpCode: string;
}

export class CreateRevstackOrganizationWebhookDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  callbackUrl: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  organizationId: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  secretKey: string;
}

export class CreateRevstackOrganizationWebhookWithoutOrgIdDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  callbackUrl: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  secretKey: string;
}

export class UpdateRevstackOrganizationWebhookDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  callbackUrl: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  organizationId: string;
}

export class UpdateRevstackOrganizationWebhookWithoutOrgIdDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true, type: String })
  callbackUrl: string;
}