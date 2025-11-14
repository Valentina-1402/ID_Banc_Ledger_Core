import { BadRequestException, Inject } from '@nestjs/common';
import { Op } from 'sequelize';
import { APP_REPOSITORIES } from 'src/core/constants';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { USER_TYPE } from 'src/core/types/enums';
import {
  PaginationQueryDTO,
  PaginationQueryService,
} from 'src/domain/kyc-service/common/pagination';
import { UserDTO } from 'src/domain/user/dto/create-user.dto';

export class AdminUsersService {
  constructor(
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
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
  async getAllAdmin(paginationQueryDto: PaginationQueryDTO) {
    const paginationFilterDetail =
      PaginationQueryService.getPaginationFilterDetail(paginationQueryDto);

    const results: UserDTO[] = await this.userRepository.findAll({
      where: {
        type: {
          [Op.in]: [USER_TYPE.ADMIN, USER_TYPE.SUPER_ADMIN],
        },
      },
      attributes: this.userAttributes,
      ...paginationFilterDetail,
      order: [['createdAt', 'DESC']],
    });
    const count = await this.userRepository.count({
      where: {
        type: {
          [Op.in]: [USER_TYPE.ADMIN, USER_TYPE.SUPER_ADMIN],
        },
      },
    });
    const meta = PaginationQueryService.getMeta({
      totalQueryCount: count,
      totalResultCount: results.length,
      currentPage: paginationQueryDto.pageNumber || 1,
      from: paginationFilterDetail.offset,
      itemsPerPage: paginationQueryDto.itemsPerPage || 20,
    });
    return { results, meta };
  }

  async getOneAdmin(id: string) {
    const admin = await this.userRepository.findOne({
      where: {
        id,
        type: {
          [Op.in]: [USER_TYPE.ADMIN, USER_TYPE.SUPER_ADMIN],
        },
      },
      attributes: this.userAttributes,
    });
    if (!admin) {
      throw new BadRequestException('Admin not found');
    }
    return admin;
  }

  async updateAdmin(
    id: string,
    data: {
      firstName?: string;
      lastName?: string;
      phoneNumber?: string;
      password?: string;
      phone?: string;
      emailAddress?: string;
    },
  ) {
    const admin = await this.userRepository.findOne({
      where: {
        id,
        type: {
          [Op.in]: [USER_TYPE.ADMIN, USER_TYPE.SUPER_ADMIN],
        },
      },
    });
    if (!admin) {
      throw new Error('Admin not found');
    }
    const newAdmin = await admin.update({
      firstName: data.firstName || admin.firstName,
      lastName: data.lastName || admin.lastName,
      phoneNumber: data.phoneNumber || admin.phoneNumber,
      password: data.password || admin.password,
      phone: data.phoneNumber || admin.phoneNumber,
      emailAddress: data.emailAddress || admin.emailAddress,
    });
    return newAdmin;
  }

  async removeAdmin(id: string) {
    const admin = await this.userRepository.findOne({
      where: {
        id,
        type: {
          [Op.in]: [USER_TYPE.ADMIN, USER_TYPE.SUPER_ADMIN],
        },
      },
    });
    if (!admin) {
      throw new Error('Admin not found');
    }
    await admin.update({
      type: USER_TYPE.USER,
    });
    return { message: 'Admin update to a user' };
  }

  async createAdmin(id: string, type: USER_TYPE) {
    const admin = await this.userRepository.findOne({
      where: {
        id,
        type: {
          [Op.in]: [USER_TYPE.ADMIN, USER_TYPE.SUPER_ADMIN],
        },
      },
    });
    if (!admin) {
      throw new Error('Admin not found');
    }
    const user = await admin.update({
      type,
    });
    return user;
  }

  async deleteAdmin(id: string) {
    const admin = await this.userRepository.findOne({
      where: {
        id,
        type: {
          [Op.in]: [USER_TYPE.ADMIN, USER_TYPE.SUPER_ADMIN],
        },
      },
    });
    if (!admin) {
      throw new Error('Admin not found');
    }
    await admin.destroy();
    return { message: 'Admin deleted' };
  }

  async inviteNewUserAsAdmin(
    data: {
      firstName?: string;
      lastName?: string;
      emailAddress: string;
      phoneNumber?: string;
    },
    type: USER_TYPE,
  ) {
    const user = await this.userRepository.create({
      ...data,
      type,
    });
    return user;
  }
}
