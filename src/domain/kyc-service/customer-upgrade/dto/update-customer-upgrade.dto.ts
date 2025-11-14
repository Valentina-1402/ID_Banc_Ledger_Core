import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { UPGRADE_REQUEST_STATUS } from 'src/core/types/enums/kyc.service.enums';

export class UpdateCustomerUpgradeDto {
  @ApiProperty({
    enum: UPGRADE_REQUEST_STATUS,
    enumName: 'UPGRADE_REQUEST_STATUS',
    type: () => UPGRADE_REQUEST_STATUS,
    example: UPGRADE_REQUEST_STATUS.APPROVED,
  })
  @IsEnum(UPGRADE_REQUEST_STATUS)
  status!: UPGRADE_REQUEST_STATUS;
}
