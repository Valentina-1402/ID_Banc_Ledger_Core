import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional } from 'class-validator';
import {
  POS_OWNER_TYPE,
  POS_SETTLEMENT_FREQUENCY,
  POS_SETTLEMENT_TYPE,
  POS_TERMINAL_TYPE,
} from 'src/core/types/enums/pos.enums';

export class AssignPosTerminalDTO {
  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  terminalId!: string;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  posProfileId!: string;

  @ApiProperty({
    type: 'string',
    required: false,
  })
  @IsOptional()
  pin?: string;
}

export class AssignPosTerminalResponse {
  @ApiProperty({
    type: 'string',
  })
  message!: string;
}

export class BulkAssignPosTerminalDTO {
  @ApiProperty({
    type: 'string',
    isArray: true,
  })
  @IsNotEmpty()
  terminals!: string[];

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  posProfileId!: string;
}

export class BulkAssignPosTerminalResponse {
  @ApiProperty({
    type: 'string',
  })
  message!: string;
}

export class UnassignPosTerminalDTO {
  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  terminalId!: string;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  posProfileId!: string;
}

export class BulkUnassignPosTerminalDTO {
  @ApiProperty({
    type: 'string',
    isArray: true,
  })
  @IsNotEmpty()
  terminals!: string[];

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  posProfileId!: string;
}

export class CreatePosTerminalDTO {
  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    type: 'string',
  })
  @IsOptional()
  externalTerminalId?: string;

  @ApiProperty({
    enum: Object.values(POS_TERMINAL_TYPE),
  })
  type: POS_TERMINAL_TYPE;

  @ApiProperty({
    type: 'string',
    required: false,
  })
  @IsOptional()
  pin?: string;
}

export class PosTerminalDTO {
  @ApiProperty({
    enum: Object.values(POS_TERMINAL_TYPE),
  })
  @IsNotEmpty()
  terminalType: POS_TERMINAL_TYPE;

  @ApiProperty({
    type: 'string',
  })
  @IsOptional()
  posProfileId?: string;

  @ApiProperty({
    type: 'string',
  })
  @IsOptional()
  accountNumber?: string;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  terminalId: string;
}

export class CreatePosTerminalResponse {
  @ApiProperty({
    type: () => PosTerminalDTO,
  })
  terminal: PosTerminalDTO;
}

class ExternalAccountDetailDTO {
  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  bankName: string;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  bankCode: string;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  accountNumber: string;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  accountName: string;
}
export class SettlementAccountDetailDTO {
  @ApiProperty({
    type: 'string',
    required: false,
  })
  @IsOptional()
  walletId?: string;

  @ApiProperty({
    type: () => ExternalAccountDetailDTO,
    required: false,
  })
  @IsOptional()
  external?: ExternalAccountDetailDTO;
}
class SettlementInputDTO {
  @ApiProperty({
    enum: Object.values(POS_SETTLEMENT_FREQUENCY),
  })
  @IsNotEmpty()
  frequency: POS_SETTLEMENT_FREQUENCY;

  @ApiProperty({
    type: () => SettlementAccountDetailDTO,
  })
  @IsNotEmpty()
  account: SettlementAccountDetailDTO;

  @ApiProperty({
    enum: Object.values(POS_SETTLEMENT_TYPE),
  })
  @IsNotEmpty()
  type: POS_SETTLEMENT_TYPE;
}

export class PosProfileDTO {
  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  id: string;

  @ApiProperty({
    enum: Object.values(POS_OWNER_TYPE),
  })
  @IsNotEmpty()
  ownerType: POS_OWNER_TYPE;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  ownerId: string;

  @ApiProperty({
    enum: Object.values(POS_SETTLEMENT_FREQUENCY),
  })
  @IsNotEmpty()
  settlementFrequency: POS_SETTLEMENT_FREQUENCY;

  @ApiProperty({
    type: () => ExternalAccountDetailDTO,
  })
  @IsNotEmpty()
  settlementAccount: SettlementAccountDetailDTO;
}

export class CreatePosProfileAdminDTO {
  @ApiProperty({
    enum: Object.values(POS_OWNER_TYPE),
  })
  @IsNotEmpty()
  profileType: POS_OWNER_TYPE;

  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  ownerId: string;

  @ApiProperty({
    type: 'string',
    required: false,
  })
  @IsNotEmpty()
  appId?: string;

  @ApiProperty({
    type: () => SettlementInputDTO,
  })
  @IsNotEmpty()
  settlement: SettlementInputDTO;

  @ApiProperty({
    type: 'string',
    required: false,
  })
  description?: string;

  @ApiProperty({
    type: 'string',
    required: true,
  })
  @IsNotEmpty()
  name: string;
}

export class CreatePosProfileResponse {
  @ApiProperty({
    type: 'string',
  })
  message!: string;

  @ApiProperty({
    type: 'string',
  })
  profileId!: string;
}

export class RetryPosSettlementDTO {
  @ApiProperty({
    type: 'string',
  })
  @IsNotEmpty()
  settlementId!: string;
}

export class RetryPosSettlementResponse {
  @ApiProperty({
    type: 'string',
  })
  message!: string;
}
