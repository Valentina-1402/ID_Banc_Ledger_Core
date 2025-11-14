import { ApiProperty } from '@nestjs/swagger';
import { USER_TYPE } from 'src/core/types/enums';
import { PaginationMeta } from 'src/domain/kyc-service/common/pagination';
import { UserDTO } from 'src/domain/user/dto/create-user.dto';

export class AdminUsersResponse {
  @ApiProperty({ type: () => [UserDTO] })
  results!: UserDTO[];

  @ApiProperty({ type: () => PaginationMeta })
  meta!: PaginationMeta;
}

export class OneAdminResponse {
  @ApiProperty({ type: () => UserDTO })
  user!: UserDTO;
}

export class MakeUserAdminDto {
  @ApiProperty()
  userId!: string;

  @ApiProperty({
    enum: USER_TYPE,
    enumName: 'USER_TYPE',
    example: USER_TYPE.ADMIN,
  })
  type: USER_TYPE;
}

export class RemoveAdminUserResponse {
  @ApiProperty()
  message!: string;
}
