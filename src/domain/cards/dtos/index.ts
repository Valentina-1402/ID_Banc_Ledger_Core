import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsArray,
  ValidateNested,
  IsEnum,
  IsNumberString,
  Min,
  Max,
  ValidateIf,
  ValidationOptions,
} from 'class-validator';
import {
  CardIssuer,
  CardProvider,
  CardScheme,
  CardSpendChannel,
  CardStatus,
  CardType,
} from 'src/core/types/enums/cards.enums';

export class CreateCardDto {
  @ApiProperty()
  @IsString()
  @IsOptional()
  organizationId?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  appId?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  walletId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  expiryMonth: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  expiryYear: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  pan: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  serialNumber: string;

  @ApiProperty({
    enum: CardIssuer,
  })
  @IsEnum(CardIssuer)
  @IsNotEmpty()
  issuer: CardIssuer;

  @ApiProperty({
    enum: CardProvider,
  })
  @IsEnum(CardProvider)
  @IsNotEmpty()
  provider: CardProvider;

  @ApiProperty({
    enum: CardSpendChannel,
  })
  @IsEnum(CardSpendChannel)
  @IsNotEmpty()
  spendChannels: CardSpendChannel;

  @ApiProperty({
    enum: CardType,
  })
  @IsEnum(CardType)
  @IsNotEmpty()
  type: CardType;

  @ApiProperty({
    enum: CardStatus,
  })
  @IsEnum(CardStatus)
  @IsNotEmpty()
  status: CardStatus;

  @ApiProperty({
    enum: CardScheme,
  })
  @IsEnum(CardScheme)
  @IsNotEmpty()
  scheme: CardScheme;
}

export class CreateNfcCardDto {
  @ApiProperty()
  @IsString()
  @IsOptional()
  organizationId?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  pan: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  serialNumber: string;

  @ApiProperty({
    enum: CardStatus,
  })
  @IsEnum(CardStatus)
  @IsNotEmpty()
  status: CardStatus;
}

export class MultipleCreateCardDto extends CreateCardDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  userId: string;
}

export class UploadCardsDto {
  @ApiProperty({
    type: [MultipleCreateCardDto],
  })
  @IsNotEmpty()
  @IsArray({ message: 'Cards must be an array' })
  @ValidateNested({ each: true })
  @Type(() => MultipleCreateCardDto)
  cards: MultipleCreateCardDto[];
}

export class BlockCardDTO {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  cardId: string;
}

export class CardResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  organizationId: string;

  @ApiProperty()
  walletId: string;

  @ApiProperty()
  expiryMonth: string;

  @ApiProperty()
  expiryYear: string;

  @ApiProperty()
  pan: string;

  @ApiProperty()
  serialNumber: string;

  @ApiProperty()
  issuer: string;

  @ApiProperty()
  provider: string;

  @ApiProperty()
  spendChannels: string;

  @ApiProperty()
  type: string;

  @ApiProperty()
  status: string;

  @ApiProperty()
  scheme: string;

  @ApiProperty()
  createdAt: string;

  @ApiProperty({ required: false })
  updatedAt?: string;
}

export class UserNfcCardInfo {
  @ApiProperty()
  organizationName: string;

  @ApiProperty()
  ownerId: string;

  @ApiProperty()
  ownerName: string;

  @ApiProperty()
  ownerEmail?: string;

  @ApiProperty()
  dateAssigned: string;

  @ApiProperty()
  cardScheme: string;

  @ApiProperty()
  walletBalance: number;

  @ApiProperty()
  walletId: string;

  @ApiProperty()
  status?: string;

  @ApiProperty()
  cardId: string;

  @ApiProperty()
  cardPan?: string;

  @ApiProperty()
  organizationId: string;

  @ApiProperty()
  accountName?: string;

  @ApiProperty()
  accountNumber?: string;
}

export class AppCardSchemeInfoDto {
  @ApiProperty()
  scheme: string;

  @ApiProperty()
  description: string;

  @ApiProperty({
    required: false,
    type: String,
  })
  orgLogoUrl?: string;

  @ApiProperty()
  organizationName: string;

  @ApiProperty()
  issuerName: string;
}
