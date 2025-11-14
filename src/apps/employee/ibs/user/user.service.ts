import { Inject, Injectable, Logger, forwardRef } from '@nestjs/common';
import {
  RegisterIbsOrganizationDto,
  
} from '../dto/ibs-organization.dto';
import { extname } from 'path';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import {
  APP_REPOSITORIES,
  EMPLOYEE_APP_BUCKET_NAME,
  EMPLOYEE_APP_STORAGE_PATH,
} from 'src/core/constants';
import { AppInputException } from 'src/core/exceptions';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { SmsService } from 'src/domain/notification/sms/sms.service';
import { UserService } from 'src/domain/user/user.service';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { OtpService } from 'src/domain/notification/otp/otp.service';
// import axios from 'axios';
import { IbsOrganizationRepository } from 'src/core/database/repositories/employee/ibs-organization.repo';
import { IbsUserRepository } from 'src/core/database/repositories/employee/ibs-user.repo';
import IbsUserModel from 'src/core/database/models/ibs-user.model';
import { IBS_USER_TYPE } from 'src/core/types/enums';

@Injectable()
export class IbsUserService {
  // private logger = new Logger('');
  constructor(
    @Inject(forwardRef(() => WalletService))
    private readonly walletService: WalletService,
    private readonly smsService: SmsService,
    private readonly supabaseFileUploadService: SupabaseFileUploadService,
    private readonly userService: UserService,
    private readonly otpService: OtpService,
    @Inject(APP_REPOSITORIES.IBS_ORGANIZATION)
    private readonly ibsOrganizationRepo: IbsOrganizationRepository,
    @Inject(APP_REPOSITORIES.IBS_USER)
    private readonly ibsUserRepo: IbsUserRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepo: UserRepository,
  ) {}

  async createUser(
    userId: string,
    userRole = IBS_USER_TYPE.ADMIN
  ): Promise<IbsUserModel> {
    const existingUser = await this.ibsUserRepo.findOne({
      where: {
        userId,
      },
    });

    if (existingUser) {
      throw new AppInputException('User already exists on Ibs');
    }

    const user = await this.ibsUserRepo.create({ userId, userRole });
    return user;
  }

  async findIbsUserByIbsId(ibsUserId: string) {
    const user = await this.ibsUserRepo.findOne({
      where: {
        id: ibsUserId,
      },
    });
    
    return user;
  }

  async findUserById(userId: string) {
    const user = await this.ibsUserRepo.findOne({
      where: {
        userId,
      },
    });
    
    return user;
  }

  async setIbsOrganizationId(
    userId: string,
    ibsOrganizationId: string,
    organizationId: string,
  ): Promise<IbsUserModel> {
    const existingUser = await this.ibsUserRepo.findOne({
      where: {
        userId,
      },
    });

    if (!existingUser) {
      throw new AppInputException('User not found');
    }

    const user = await this.ibsUserRepo.update(
      {
        ibsOrganizationId,
        organizationId
      },
      {
        where: {
          userId
        },
      },
    );

    return existingUser
  }

  async findUserByEmail(emailAddress: string) {
    const existingUser = await this.userRepo.findOne({
      where: { emailAddress },
    });

    return existingUser;
  }

  async findIbsUserByCoreUserId(userId: string) {
    const existingIbsUser = await this.ibsUserRepo.findOne({
      where: { userId },
    })

    return existingIbsUser;
  }
}
