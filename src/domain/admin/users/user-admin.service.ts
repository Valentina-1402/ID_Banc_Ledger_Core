import { Injectable, Inject } from '@nestjs/common';
import UserModel from '../../../core/database/models/user.model';
import { AppInputException } from '../../../core/exceptions';
import { APP_REPOSITORIES } from '../../../core/constants';
import { UpdateUserInfoDTO } from '../../../core/http/responses/models/auth.response';
import LittleAppUserModel from 'src/core/database/models/little-app-user.model';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { LittleAppUserRepository } from 'src/core/database/repositories/little/little-app-user.repo';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { LITTLE_APP_USER_ROLE } from 'src/core/types/enums/little.app.enums';
import { SvixIntegrationEventBusService } from 'src/domain/notification/event/svix/svix-integration-event-bus.service';
import { LittleParentInviteEvent } from 'src/core/events/little-app/LittleParentInvite.event';
import { AdminUpdateCoreUserDto } from './dto';

@Injectable()
export class UserAdminService {
  constructor(
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_USER)
    private readonly littleAppUserRepository: LittleAppUserRepository,
    private readonly svixEventBusServcie: SvixIntegrationEventBusService,
  ) {}

  private readonly userAttributes = [
    'id',
    'firstName',
    'lastName',
    'middleName',
    'emailAddress',
    'createdAt',
    'updatedAt',
    'isActive',
    'type',
    'sex',
    'idStatus',
    'userCode',
  ];

  async getUsers(): Promise<UserModel[]> {
    return this.userRepository.findAll({
      attributes: this.userAttributes,
    });
  }

  async getUser(id: string): Promise<UserModel> {
    return this.findUserById(id);
  }

  async findUserById(userId: string) {
    const user = await this.userRepository.findByPk(userId, {
      attributes: this.userAttributes,
    });
    if (!user) throw new AppInputException('user not found');
    return user;
  }

  async updateUser(id: string, body: UpdateUserInfoDTO): Promise<UserModel> {
    const user = await this.findUserById(id);

    await user.update({
      emailAddress: body.email ? body.email : user.emailAddress,
      lastName: body.lastName ? body.lastName : user.lastName,
      firstName: body.firstName ? body.firstName : user.firstName,
      middleName: body.middleName ? body.middleName : user.middleName,
      phoneNumber: body.phoneNumber ? body.phoneNumber : user.phoneNumber,
      isActive: body.isActive ? body.isActive : user.isActive,
    });

    return this.findUserById(user.id);
  }

  async deleteUser(userId: string) {
    const user = await this.findUserById(userId);
    if (!user) throw new AppInputException('user not found');
    await user.destroy();
    return true;
  }

  async listLittleUsers(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<LittleAppUserModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.littleAppUserRepository
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.littleAppUserRepository
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async listAllUsers(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<UserModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.userRepository
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    } else {
      return await this.userRepository
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async inviteLittleParent(childId: string): Promise<void> {
    const littleUser = await this.littleAppUserRepository.findOne({
      where: {
        userId: childId,
      },
    });

    if (!littleUser) {
      throw new AppInputException('User is not a member of little');
    }

    const parents = await this.littleAppUserRepository.findAll({
      where: {
        familyId: littleUser.familyId,
        userRole: LITTLE_APP_USER_ROLE.PARENT,
      },
    });

    for (const parent of parents) {
      const user = await this.userRepository.findByPk(parent.userId);

      if (!user) continue;

      const parentInviteEvent = new LittleParentInviteEvent({
        phoneNumber: user.phoneNumber ?? '',
        emailAddress: user.emailAddress ?? '',
        defaultPassword: 'Password123',
      });
      await this.svixEventBusServcie.publish(parentInviteEvent);
    }
  }

  async updateCoreUser(userId: string, params: AdminUpdateCoreUserDto) {
    const user = await this.userRepository.findByPk(userId);
    if (!user) {
      throw new AppInputException('User not found');
    }
    if (params.emailAddress && params.emailAddress !== user.emailAddress) {
      // check if email already exists
      const emailExists = await this.userRepository.findOne({
        where: {
          emailAddress: params.emailAddress,
        },
      });
      if (emailExists) {
        throw new AppInputException('Email already exists');
      }
      user.emailAddress = params.emailAddress;
    }

    if (params.phoneNumber && params.phoneNumber !== user.phoneNumber) {
      // check if phone number already exists
      const phoneExists = await this.userRepository.findOne({
        where: {
          phoneNumber: params.phoneNumber,
        },
      });
      if (phoneExists) {
        throw new AppInputException('Phone number already exists');
      }
      user.phoneNumber = params.phoneNumber;
    }

    if (params.nin) {
      user.nin = params.nin;
    }

    await user.save();

    return user;
  }
}
