import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsBoolean,
} from 'class-validator';
import { LittleWalletDto } from './wallet.dto';

export class ConnectCardToLittleUserDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  cardPan: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  walletId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  userId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  organizationId: string;
}

export class ConnectCardToChildDto extends ConnectCardToLittleUserDto {
}

export class ConnectCardToLittleUserResponse {
  @ApiProperty({ required: true, type: String })
  message: string;
}

export class RemoveCardFromChildDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  cardId: string;

  // @IsString()
  // @IsNotEmpty()
  // @ApiProperty({ required: true, type: String })
  // littleUserId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  userId: string;
}

export class RemoveCardFromChildResponse {
  @ApiProperty({ required: true, type: String })
  message: string;
}

export class GetUserCardResponse {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: String })
  cardPan: string;

  @ApiProperty({ required: true, type: String })
  cardStatus: string;

  @ApiProperty({ required: true, type: String })
  serialNumber?: string;

  @ApiProperty({ required: true, type: () => LittleWalletDto })
  cardWallet: LittleWalletDto;
}

export class BlockUserCardDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  littleUserId: string;
}

export class UnblockUserCardDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  littleUserId: string;
}

export class BlockUserCardResponse {
  @ApiProperty({ required: true, type: String })
  message: string;
}

export class UnblockUserCardResponse {
  @ApiProperty({ required: true, type: String })
  message: string;
}

export class ChargeNfcCardDto {
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: Number })
  amount: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  cardId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  eposTerminalId: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  memo?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  transactionPin: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  userId: string;

  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  sessionId: string;
}

export class ChargeNfcCardResponseDto {
  @ApiProperty({ required: true, type: String })
  transactionRef: string;

  @ApiProperty({ required: true, type: String })
  qrCode: string;
}

export class CreateChildCardPaymentDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: false,
    type: String,
    description: 'Amount',
  })
  amount: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    description: 'Child wallet Id',
  })
  childWalletId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    description: 'Card payment type',
    enum: ['new', 'replacement'],
    example: 'new | replacement',
  })
  paymentType: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    description: 'Card type',
    enum: ['id_card', 'nfc_card'],
    example: 'id_card | nfc_card',
  })
  cardType: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    description: 'Student type',
    enum: ['boarder', 'day'],
    example: 'boarder | day',
  })
  studentType?: string;

  @IsBoolean()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: Boolean,
    description: 'This can be true or false',
    default: true,
    enum: [true, false],
  })
  chargeWallet: boolean;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    description: 'Optional child passport',
  })
  childPassport?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    description: 'Optional child gender',
    enum: ['male', 'female'],
    example:'male | female',
  })
  childGender?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    description: 'Optional child class',
  })
  childClass?: string;

  @IsNumber()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: Number,
    description: 'Optional card holder amount',
  })
  cardHolderAmount?: number;
}

export class FetchLittleCardLimitDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    description: 'Child wallet Id',
  })
  walletId: string;
}

export class ChargeLittleCardPaymentDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: false,
    type: String,
    description: 'Amount',
  })
  amount: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    description: 'Child wallet Id',
  })
  childWalletId: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    description: 'Student type (optional)',
    enum: ['boarder', 'day'],
    example: 'boarder | day',
  })
  studentType?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    description: 'Card payment type',
    enum: ['new', 'replacement'],
    example: 'new | replacement',
  })
  paymentType: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    description: 'Card type',
    enum: ['id_card', 'nfc_card'],
    example: 'id_card | nfc_card',
  })
  cardType: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    description: 'Who bears the charge for this payment',
    enum: ['school', 'child'],
    example:'school | child',
  })
  bearsCharge: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    description: 'Optional child passport',
  })
  childPassport?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    description: 'Optional child gender',
    enum: ['male', 'female'],
    example: 'male | female',
  })
  childGender?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    description: 'Optional child class',
  })
  childClass?: string;

  @IsNumber()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: Number,
    description: 'Card holder amount',
  })
  cardHolderAmount?: number;
}

export class CreateStaffCardPaymentDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: false,
    type: String,
    description: 'Amount',
  })
  amount: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    description: 'Staff wallet Id',
  })
  staffWalletId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    description: 'Card payment type',
  })
  paymentType: string;
}

export class UpdateLittleCardReplacementStatusDto {
  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    description: 'Replacement status',
    example: 'ready_to_replace | ready_to_print | printed | dispatched | delivered',
  })
  status?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    description: 'Child Passport',
  })
  childPassport?: string;
}

export class UpdateLittleNewCardDto {
  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    description: 'Onboarding status',
    example: 'ready_to_replace | ready_to_print | printed | dispatched | delivered',
  })
  onboardingStatus?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    description: 'Payment status',
    example: 'pending | paid | failed',
  })
  paymentStatus?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    description: 'Card pan',
  })
  cardPan?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    description: 'Transaction ID',
  })
  txId?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    description: 'Child Passport',
  })
  childPassport?: string;
}