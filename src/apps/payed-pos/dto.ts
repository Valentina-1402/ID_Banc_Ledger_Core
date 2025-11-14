import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { REGISTRATION_TYPE } from 'src/core/types/enums';

export class PayedChargeNfcCardResponseInfoDto {
  @ApiProperty({ required: true, type: String })
  transactionRef: string;

  @ApiProperty({ required: true, type: String })
  qrCode: string;

  @ApiProperty({ required: true, type: String })
  cardPan: string;

  @ApiProperty({ required: true, type: Number })
  amount: number;

  @ApiProperty({ required: true, type: String })
  accountNumber: string;

  @ApiProperty({ required: true, type: String })
  customerName: string;

  @ApiProperty({ required: true, type: String })
  organizationName: string;

  @ApiProperty({ required: false, type: Number })
  discountAmount?: number;

  @ApiProperty({ required: true, type: String })
  date: string;

  @ApiProperty({ required: false, enum: ['qrcode', 'nfcard'] })
  channel?: 'qrcode' | 'nfcard';
}

export class PayedChargeNfcCardResponseDto {
  @ApiProperty({ required: true, type: Boolean })
  isTransactionPinSet: boolean;

  @ApiProperty({
    type: () => PayedChargeNfcCardResponseInfoDto,
  })
  transactionInfo?: PayedChargeNfcCardResponseInfoDto;
}

export class PayedChargeNubanWalletResponseDto {
  @ApiProperty({ required: true, type: Boolean })
  isTransactionPinSet: boolean;

  @ApiProperty({
    type: () => PayedChargeNfcCardResponseInfoDto,
  })
  transactionInfo?: PayedChargeNfcCardResponseInfoDto;
}

export class PayedChargeNfcCardDto {
  @ApiProperty({ required: true, type: Number })
  amount: number;

  @ApiProperty({ required: true, type: String })
  cardPan: string;

  @ApiProperty({ required: true, type: String })
  eposTerminalId: string;

  @ApiProperty({ required: true, type: String })
  eposTerminalSerialNumber: string;

  @ApiProperty({ required: false, type: String })
  memo?: string;

  @ApiProperty({ required: true, type: String })
  transactionPin: string;

  @ApiProperty({ required: false, type: Number })
  discountInPercent?: number;

  //   @ApiProperty({ required: true, type: String })
  //   userId: string;

  @ApiProperty({ required: true, type: String })
  hash: string;

  @ApiProperty({ required: false, enum: ['qrcode', 'nfcard'] })
  channel?: 'qrcode' | 'nfcard';

  @ApiProperty({ required: true, type: Object })
  metaData?: Record<string, any>;

  @ApiProperty({ required: true, type: String })
  sessionId: string;
}

export class PayedChargeNubanWalletDto {
  @ApiProperty({ required: true, type: Number })
  amount: number;

  @ApiProperty({ required: true, type: String })
  accountNumber: string;

  @ApiProperty({ required: true, type: String })
  eposTerminalId: string;

  @ApiProperty({ required: true, type: String })
  eposTerminalSerialNumber: string;

  @ApiProperty({ required: false, type: String })
  memo?: string;

  @ApiProperty({ required: true, type: String })
  transactionPin: string;

  @ApiProperty({ required: false, type: Number })
  discountInPercent?: number;

  @ApiProperty({ required: true, type: String })
  hash: string;

  @ApiProperty({ required: false, enum: ['qrcode', 'nfcard'] })
  channel?: 'qrcode' | 'nfcard';

  @ApiProperty({ required: true, type: Object })
  metaData?: Record<string, any>;

  @ApiProperty({ required: true, type: String })
  sessionId: string;
}

export class CreateRevStackOneCollectBusinessResponse {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: String })
  revstackOrganizationId: string;

  @ApiProperty({ required: true, type: String })
  name?: string;

  @ApiProperty({ required: true, type: String })
  organizationId?: string;

  @ApiProperty({ required: true, type: String })
  ownerId: string;

  @ApiProperty({ required: true, type: String })
  revstackUserId?: string;
}

export class AddOncollectTerminalDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  terminalId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  serialNumber: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  organizationId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  revstackOrganizationId: string;
}

export class CreateOncollectTerminalResponse {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: String })
  terminalId: string;

  @ApiProperty({ required: true, type: String })
  serialNumber: string;

  @ApiProperty({ required: true, type: String })
  organizationId: string;

  @ApiProperty({ required: true, type: String })
  revstackOrganizationId: string;
}

export class PayedPosSetUserPinByCardPanDto {
  @ApiProperty()
  cardPan: string;

  @ApiProperty()
  pin: string;

  @ApiProperty()
  hash: string;
}

export class PayedPosCardBalanceResponse {
  @ApiProperty({ type: Number })
  balance: number;

  @ApiProperty({ type: String })
  customerName: string;

  @ApiProperty({ type: String })
  accountNumber: string;

  @ApiProperty({ type: String })
  cardNumber: string;

  @ApiProperty({ type: String })
  date: string;
}

export class PayedPosOnboardBusinessDTO {
  @ApiProperty({ required: true, type: String, example: 'JDK LTD' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ required: true, type: String, example: 'contact@jdk.com.ng' })
  @IsString()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ required: true, type: String, example: '5ae3-duf8-fur4-8gr6' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ required: true, type: String, example: 'jdk.com.ng' })
  @IsString()
  @IsNotEmpty()
  website: string;

  @ApiProperty({ required: true, type: String, example: '09047362233' })
  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @ApiProperty({ required: true, type: String, example: '64, Shino street' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({ required: true, type: String, example: 'Lagos' })
  @IsString()
  @IsNotEmpty()
  state: string;

  @ApiProperty({
    required: true,
    type: String,
    enum: REGISTRATION_TYPE,
    example: 'private_incorporated_company',
  })
  @IsString()
  @IsNotEmpty()
  type: REGISTRATION_TYPE;
}
