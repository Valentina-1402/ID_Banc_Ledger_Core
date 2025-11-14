import { Injectable } from '@nestjs/common';
import { UserService } from '../user/user.service';
import {
  UpdateUserToAdminDTO,
  UserResponse,
} from '../../core/http/responses/models/auth.response';
import { USER_TYPE } from '../../core/types/enums';

@Injectable()
export class AdminService {
  constructor(private userService: UserService) {}

  async updateUserToAdmin(params: UpdateUserToAdminDTO): Promise<UserResponse> {
    const user = await this.userService.findUserById(params.userId);

    const newUser = await user.update({
      type: USER_TYPE.ADMIN,
    });

    return {
      email: newUser.emailAddress,
      // twoFaEnabled: newUser.twoFaEnabled,
      id: newUser.id,
      type: newUser.type,
      lastName: newUser.lastName,
      firstName: newUser.firstName,
      middleName: newUser.middleName,
      phoneNumber: newUser.phoneNumber,
      isActive: newUser.isActive,
      // twoFaVerified: newUser.twoFaVerified,
    };
  }
}
