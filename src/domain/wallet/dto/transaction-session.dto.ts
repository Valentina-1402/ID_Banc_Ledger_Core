import { ApiProperty } from "@nestjs/swagger";

export class GenerateTransactionSessionPayloadDto {
    @ApiProperty({
      required: true,
    })
    accountNumberOrCardPan: string;
  }
export class GenerateTransactionSessionResponseDto {
    @ApiProperty({
      required: true,
    })
    sessionId: string;
  }