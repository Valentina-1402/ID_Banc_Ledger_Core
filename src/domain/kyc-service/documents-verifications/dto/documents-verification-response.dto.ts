import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, IsUUID } from 'class-validator';
import { DOCUMENT_VERIFICATION_TYPE } from 'src/core/types/enums/kyc.service.enums';
import { CustomerUpgradeResponseDTO } from '../../customer-upgrade/dto/customer-upgrade-response.dto';

export class DocumentsVerificationResponseDTO {
  @ApiProperty()
  @IsUUID()
  id: string;

  @ApiProperty()
  @IsString()
  customerReference: string;

  @ApiProperty({
    type: () => DOCUMENT_VERIFICATION_TYPE,
    enum: DOCUMENT_VERIFICATION_TYPE,
  })
  @IsEnum(DOCUMENT_VERIFICATION_TYPE)
  documentType: DOCUMENT_VERIFICATION_TYPE;

  @ApiProperty()
  @IsString()
  documentNumber: string;

  @ApiProperty()
  @IsString()
  externalServiceResponse: string;

  @ApiProperty({ type: () => CustomerUpgradeResponseDTO })
  customerUpgrade?: CustomerUpgradeResponseDTO;
}
