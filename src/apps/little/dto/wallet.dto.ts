import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { LITTLE_APP_WALLET_TYPE } from 'src/core/types/enums/little.app.enums';

export class LittleWalletDto {
  @ApiProperty({ required: true, type: String })
  accountNumber: string;

  @ApiProperty({ required: false, type: String })
  nubanAccountNumber?: string;

  @ApiProperty({ required: true, type: String })
  walletId: string;

  @ApiProperty({ required: true, type: String })
  organizationId: string;

  @ApiProperty({ required: true, type: String })
  littleWalletId: string;

  @ApiProperty({ required: true, type: String })
  accountName?: string;

  @ApiProperty({ required: true, type: Number })
  balance: number;

  @ApiProperty({ required: true, type: String })
  ownerId: string;

  @ApiProperty({ required: false, type: Boolean })
  cardRequested?: boolean;

  nubanBankName?: string;
}

export class UpdateLittleUserWalletDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  littleWalletId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  accountName: string;
}

export class UpdateLittleUserWalletResponse {
  @ApiProperty({ required: true, type: String })
  message: string;
}

export class LittleUserWalletsResponse {
  @ApiProperty({ required: true, isArray: true, type: () => LittleWalletDto })
  wallets: LittleWalletDto[];
}

export class GetLittleOrganizationSettlementWalletResponse {
  @ApiProperty({ required: true, type: () => LittleWalletDto })
  wallet: LittleWalletDto;
}

export class ParentFundChildDto {
  @ApiProperty({ required: true, type: Number })
  amount: number;

  @ApiProperty({ required: true, type: String, isArray: true })
  littleUserIds: string[];

  @ApiProperty({ required: true, type: String })
  littleParentId: string;

  @ApiProperty({ required: false, type: String })
  narration?: string;
}

export class ParentFundChildResponse {
  @ApiProperty({ required: true, type: String })
  message: string;
}

export class AssignWalletToLittleUserDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  walletId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, enum: Object.values(LITTLE_APP_WALLET_TYPE) })
  type: string;
}