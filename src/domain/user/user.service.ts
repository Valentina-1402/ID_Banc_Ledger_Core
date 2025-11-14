/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-unsafe-optional-chaining */
import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import UserModel from '../../core/database/models/user.model';
import { UserRepresentation } from '../../core/types/models/user.representation';
import { AppInputException } from '../../core/exceptions/app-input.exception';
import { StringUtil } from '../../core/utils/string-util';
import { Op } from 'sequelize';
import QRCode from 'qrcode';
import BlacklistedTokenModel from 'src/core/database/models/blacklisted-tokens.model';
import { UserRepository } from '../../core/database/repositories/user.repo';
import { BlacklistedTokenRepository } from '../../core/database/repositories/blacklisted-repository';
import { APP_REPOSITORIES } from 'src/core/constants';
import { PaginatedResponse, PaginationInput } from 'src/core/types/types';

@Injectable()
export class UserService {
  constructor(
    @Inject(APP_REPOSITORIES.BLACKLISTED_TOKENS)
    private readonly blacklistedTokenRepository: BlacklistedTokenRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
  ) {}

  async create(user: CreateUserDto): Promise<UserModel> {
    return this.userRepository.create({ ...user });
  }

  async createUser(param: {
    emailAddress?: string;
    password?: string;
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
    id?: string;
    gender?: 'male' | 'female'
  }): Promise<UserRepresentation | undefined> {
    try {
      const filter: any = [];
      const userData: any = {
        password: param.password,
        firstName: param.firstName,
        lastName: param.lastName,
        sex: param.gender,
        userCode: StringUtil.generateShortUUID(),
      };

      if (param.id) {
        userData.id = param.id;
      }

      if (param.emailAddress) {
        param.emailAddress = param.emailAddress.toLowerCase();
        filter.push({ emailAddress: param.emailAddress });
        userData.emailAddress = param.emailAddress;
      }

      if (param.phoneNumber) {
        const phoneNumber = param.phoneNumber
          ? StringUtil.normalizePhoneNumber(param.phoneNumber)
          : undefined;
        filter.push({
          phoneNumber: param.phoneNumber
            ? StringUtil.normalizePhoneNumber(param.phoneNumber)
            : '',
        });
        userData.phoneNumber = phoneNumber;
      }

      if (filter.length > 0) {
        const existingUser = await this.userRepository.findOne({
          where: {
            [Op.or]: filter,
          },
        });
        if (existingUser)
          throw new BadRequestException('invalid email or phone number');
      }

      const user = await this.userRepository.create(userData);
      if (user) {
        return {
          ...user.dataValues,
          password: undefined,
          pin: undefined,
        };
      }
    } catch (e) {
      console.log(e.message);
      throw e;
    }
  }

  async findByEmail(email: string): Promise<UserRepresentation | undefined> {
    const user = await this.userRepository.findOne({
      where: {
        emailAddress: email,
      },
    });

    if (user) {
      return {
        ...user.dataValues,
        password: undefined,
      };
    }
  }

  async findUsersByEmailOrPhoneNumber({
    emailAddress,
    phoneNumber,
  }: {
    emailAddress?: string;
    phoneNumber?: string;
  }): Promise<UserRepresentation[] | []> {
    if (!emailAddress && !phoneNumber) {
      throw new AppInputException('Invalid Email Address or Phone Number!');
    }
    const condition: any = [];

    if (emailAddress) {
      condition.push({ emailAddress });
    }

    if (phoneNumber) {
      condition.push({
        phoneNumber: StringUtil.normalizePhoneNumber(phoneNumber),
      });
    }
    const users = await this.userRepository.findAll({
      where: {
        [Op.or]: condition,
      },
    });
    if (!users.length ) return []
    return users.map(x=> {
        return {
        ...x.dataValues,
        password: undefined,
      }
    });
  }

  async findByEmailOrPhoneNumber({
    emailAddress,
    phoneNumber,
  }: {
    emailAddress?: string;
    phoneNumber?: string;
  }): Promise<UserRepresentation | undefined> {
    if (!emailAddress && !phoneNumber) {
      throw new AppInputException('Invalid Email Address or Phone Number!');
    }
    const condition: any = [];

    if (emailAddress) {
      condition.push({ emailAddress });
    }

    if (phoneNumber) {
      condition.push({
        phoneNumber: StringUtil.normalizePhoneNumber(phoneNumber),
      });
    }
    const user = await this.userRepository.findOne({
      where: {
        [Op.or]: condition,
      },
    });
    // if (!user) throw new BadRequestException('user not found');
    if (user) {
      return {
        ...user.dataValues,
        password: undefined,
      };
    }
  }

  async findByPhoneNumber(
    phoneNumber: string,
  ): Promise<UserRepresentation | undefined> {
    if (!StringUtil.isValidPhoneNumber(phoneNumber)) {
      throw new AppInputException('Invalid phone Number!!!');
    }
    const normalizePhoneNumber = StringUtil.normalizePhoneNumber(phoneNumber);
    let normalPhoneNumber = phoneNumber;

    if (phoneNumber.startsWith('+234') || phoneNumber.startsWith('234')) {
      normalPhoneNumber = phoneNumber.replace('+234', '0');
    }

    if (phoneNumber.startsWith('234')) {
      normalPhoneNumber = phoneNumber.replace('234', '0');
    }

    const user = await this.userRepository.findOne({
      where: {
        [Op.or]: [
          {
            phoneNumber: normalPhoneNumber,
          },
          {
            phoneNumber: normalizePhoneNumber,
          },
        ],
      },
    });

    if (user) {
      return {
        ...user.dataValues,
        password: undefined,
      };
    }
  }

  async findUserById(userId: string) {
    const user = await this.userRepository.findByPk(userId);
    if (!user) throw new AppInputException('user not found');
    return user;
  }

  async findById(userId: string): Promise<UserRepresentation | undefined> {
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
    });

    if (user) {
      return {
        ...user.dataValues,
        password: undefined,
        pin: undefined,
        isPinSet: user.pin ? true : false,
      };
    }
  }

  async updateUserPassword(params: {
    newPassword: string;
    emailAddress: string;
  }): Promise<UserRepresentation> {
    const user = await this.userRepository.findOne({
      where: {
        emailAddress: params.emailAddress,
      },
    });

    if (!user) {
      throw new AppInputException('Invalid User!');
    }

    user.password = params.newPassword;

    await user.save();

    return {
      ...user.dataValues,
      password: undefined,
    };
  }

  async updateUser(params: {
    emailAddress: string;
    firstName?: string;
    middleName?: string;
    lastName?: string;
    phoneNumber?: string;
    gender?: string;
  }): Promise<UserRepresentation> {
    const user = await this.userRepository.findOne({
      where: {
        [Op.or]: [{emailAddress: params.emailAddress}, {phoneNumber: StringUtil.normalizePhoneNumber(params.phoneNumber ?? "")}],
      },
    });

    if (!user) {
      throw new AppInputException('Invalid User!');
    }

    if (params.firstName) user.firstName = params.firstName;
    if (params.middleName) user.middleName = params.middleName;
    if (params.lastName) user.lastName = params.lastName;
    if (params.phoneNumber && !user.phoneNumber ) user.phoneNumber = StringUtil.normalizePhoneNumber(params.phoneNumber)
    if (params.emailAddress && !user.emailAddress) user.emailAddress = params.emailAddress

    await user.save();
    return {
      ...user.dataValues,
      password: undefined,
    };
  }

  async getUserWithPassword(emailAddress: string): Promise<
    | {
        user: UserRepresentation;
        passwordHash: string;
      }
    | undefined
  > {
    const user = await this.userRepository.findOne({
      where: {
        emailAddress,
      },
      attributes: [
        'password',
        'id',
        'firstName',
        'lastName',
        'middleName',
        'userCode',
        'phoneNumber',
        'emailAddress',
        'type',
        'isActive',
      ],
    });

    if (user) {
      const { password, ...profile } = user?.dataValues;
      return {
        passwordHash: password,
        user: profile,
      };
    }
  }

  async getUserWithPasswordByPhoneNumber(phoneNumber: string): Promise<
    | {
        user: UserRepresentation;
        passwordHash: string;
      }
    | undefined
  > {
    const user = await this.userRepository.findOne({
      where: {
        phoneNumber: StringUtil.normalizePhoneNumber(phoneNumber),
      },
      attributes: [
        'password',
        'id',
        'firstName',
        'lastName',
        'middleName',
        'userCode',
        'phoneNumber',
        'emailAddress',
        'type',
        'isActive',
      ],
    });

    if (user) {
      const { password, ...profile } = user?.dataValues;
      return {
        passwordHash: password,
        user: profile,
      };
    }
  }

  async updateUserPin(params: { userId: string; pin: string }) {
    const user = await this.userRepository.findByPk(params.userId);
    if (!user) throw new AppInputException('user not found');
    user.pin = params.pin;
    const us = await user.save();
    return us.dataValues;
  }

  async getUserHashedPin(params: {
    userId: string;
    pin: string;
  }): Promise<string> {
    const user = await this.userRepository.findByPk(params.userId, {
      attributes: ['pin'],
    });
    if (!user) throw new AppInputException('Invalid User!');
    return user?.dataValues?.pin as string;
  }

  async getQRCode(userId: string) {
    const user = await this.userRepository.findByPk(userId);
    if (!user) throw new AppInputException('user not found');
    let userCode = user.dataValues.userCode;
    if (!user.userCode) {
      userCode = StringUtil.generateShortUUID();
      await user.update({
        userCode,
      });
    }
    const url = await QRCode.toDataURL(user.dataValues.userCode);
    return url;
  }

  async isTokenBlacklisted(token: string): Promise<boolean> {
    const blacklistedToken = await this.blacklistedTokenRepository.findOne({
      where: {
        token,
      },
    });

    return !!blacklistedToken;
  }

  async createBlacklistedToken({
    token,
    type,
  }: {
    token: string;
    type: string;
  }): Promise<BlacklistedTokenModel> {
    return this.blacklistedTokenRepository.create({
      token,
      type,
      expiredAt: new Date(),
    });
  }

  async updateUserProfile(
    userId: string,
    params: {
      firstName?: string | undefined;
      lastName?: string | undefined;
      middleName?: string | undefined;
      phoneNumber?: string | undefined;
    },
  ) {
    const user = await this.userRepository.findByPk(userId);
    if (!user) throw new AppInputException('user not found');
    const newUser = await user.update({
      firstName: params.firstName || user.firstName,
      lastName: params.lastName || user.lastName,
      middleName: params.middleName || user.middleName,
      phoneNumber: params.phoneNumber || user.phoneNumber,
    });
    return {
      ...newUser.dataValues,
      password: undefined,
      pin: undefined,
    };
  }

  async listUsers(params: {
    pagination?: PaginationInput;
  }): Promise<PaginatedResponse<UserModel>> {
    return this.userRepository.fetchPaginatedData(params);
  }

  async userResolver(query: object) {
    const user = await this.userRepository.findOne({ where: { ...query } });
    return user;
  }
}
