import { BadRequestException, Inject, Injectable, Logger, forwardRef } from '@nestjs/common';
import {
  APP_REPOSITORIES,
  EMPLOYEE_APP_BUCKET_NAME,
  EMPLOYEE_APP_STORAGE_PATH,
} from 'src/core/constants';
import { Op } from 'sequelize';
import { AppException, AppInputException } from 'src/core/exceptions';
// import axios from 'axios';
import { IbsUserPrivilegeRepository } from 'src/core/database/repositories/employee/ibs-user-privileges.repo';
import { IbsRolePrivilegeRepository } from 'src/core/database/repositories/employee/ibs-user-role-privileges.repo';
import { IbsOrganizationMemberRepository } from 'src/core/database/repositories/employee/ibs-organization-member.repo';
import { IbsUserRepository } from 'src/core/database/repositories/employee/ibs-user.repo';
import { IbsUserService } from '../user/user.service';
import { IBS_USER_DEVICE_STATUS, IBS_USER_TYPE, IBS_ROLE_PRIVILEGE_STATUS, IBS_USER_WALLET_PRIVILEGE_STATUS } from 'src/core/types/enums';
import { IBS_MEMBER_STATUS } from 'src/core/database/models/ibs-organization-members';
import { OtpService } from 'src/domain/notification/otp/otp.service';
import { Sequelize } from 'sequelize-typescript';
import { sequelizeFactory } from 'src/core/database/util';
import { IbsUserWalletPrivilegeRepository } from 'src/core/database/repositories/employee/ibs-user-wallet-privileges.repo';
import { UpdateUserWalletPrivilegeToIbsUserDTO } from '../dto/ibs-organization.dto';

interface Permission {
  userPrivilegeId: string;
  privilegeId: string;
  status: IBS_ROLE_PRIVILEGE_STATUS;
}

interface PermissionRequestBody {
  privileges: Permission[];
}

interface WalletPermission {
  canInitiateTransaction: boolean;
  canApproveTransaction: boolean;
  canCancelTransaction: boolean;
}

interface UpdateWalletPermission {
  canInitiateTransaction: boolean;
  canApproveTransaction: boolean;
  canCancelTransaction: boolean;
  status: IBS_USER_WALLET_PRIVILEGE_STATUS;
}

@Injectable()
export class RoleBasedAccessControlService {
  private readonly logger = new Logger(RoleBasedAccessControlService.name);
  constructor(
    @Inject(APP_REPOSITORIES.IBS_USER_PRIVILEGE)
    private readonly ibsUserPrivilegeRepo: IbsUserPrivilegeRepository,
    @Inject(APP_REPOSITORIES.IBS_WALLET_PRIVILEGE)
    private readonly ibsWalletPrivilegeRepo: IbsUserWalletPrivilegeRepository,
    @Inject(APP_REPOSITORIES.IBS_ROLE_PRIVILEGE)
    private readonly ibsRolePrivilegeRepo: IbsRolePrivilegeRepository,
    @Inject(APP_REPOSITORIES.IBS_MEMBER_ORGANIZATION)
    private readonly ibsOrgMemberRepo: IbsOrganizationMemberRepository,
    @Inject(APP_REPOSITORIES.IBS_USER)
    private readonly ibsUserRepo: IbsUserRepository,
    private readonly otpService: OtpService,
    private readonly ibsUserService: IbsUserService,

  ) {}

  async assignUserToRolePrivilege(
    ibsUserId: string,
    ibsMemberRole: IBS_USER_TYPE
  ) {

      const ibsUser = await this.ibsUserService.findIbsUserByIbsId(ibsUserId);

     if (!ibsUser) throw new AppInputException('User does not exist on Ibs');

      const getRolePrivileges = await this.ibsRolePrivilegeRepo.findAll({
        where:{
          userRole: ibsMemberRole,
          status: IBS_ROLE_PRIVILEGE_STATUS.ACTIVE
        }
      });

      const transaction = await this.sequelize.transaction();
      try {
          const result = await this.sequelize.transaction(async (trans) => {
            getRolePrivileges.forEach(async (getRolePrivilege) => {
                  await this.ibsUserPrivilegeRepo.create({
                    ibsUserId,
                    privilegeId: getRolePrivilege.id,
                    status: IBS_ROLE_PRIVILEGE_STATUS.ACTIVE
                  })
            });
          });
          await transaction.commit();
          return result;

      } catch (error) {
        await transaction.rollback();
        throw new AppException(error);
      }
  }

  async getUserPrivileges(
    ibsUserId: string
  ) {

      const ibsUser = await this.ibsUserService.findIbsUserByIbsId(ibsUserId);

     if (!ibsUser) throw new AppInputException('User does not exist on Ibs');

      const getRolePrivileges = await this.ibsUserPrivilegeRepo.findAll({
        where:{
          ibsUserId,
          status: IBS_ROLE_PRIVILEGE_STATUS.ACTIVE
        }
      });

      return getRolePrivileges;
  }

  async updateUserToRolePrivilege(
    ibsUserId: string,
    ibsUserPrivileges: PermissionRequestBody
  ) {

      const ibsUser = await this.ibsUserService.findIbsUserByIbsId(ibsUserId);

     if (!ibsUser) throw new AppInputException('User does not exist on Ibs');


      const transaction = await this.sequelize.transaction();
      try {
          const result = await this.sequelize.transaction(async (trans) => {
            ibsUserPrivileges.privileges.forEach(async (ibsUserPrivilege) => {
              await this.ibsUserPrivilegeRepo.update(
                {
                  status: ibsUserPrivilege.status
                },
                {
                  where: {
                    id: ibsUserPrivilege.userPrivilegeId,
                    ibsUserId,
                    privilegeId: ibsUserPrivilege.privilegeId
                  },
                },
              );
            });
          });
          await transaction.commit();
          return result;

      } catch (error) {
        await transaction.rollback();
        throw new AppException(error);
      }
  }

  async assignWalletPrivilegeToIbsUser(
    ibsUserId: string,
    walletPrivileges : WalletPermission
  ) {

      const ibsUser = await this.ibsUserService.findIbsUserByIbsId(ibsUserId);

     if (!ibsUser) throw new AppInputException('User does not exist on Ibs');

      const getUserWalletPrivileges = await this.ibsWalletPrivilegeRepo.findOne({
        where:{
          ibsUserId: ibsUserId
        }
      });

      if (getUserWalletPrivileges) throw new AppInputException('User already has wallet privileges. Kindly Update');

      const userWalletPrivileges = await this.ibsWalletPrivilegeRepo.create({
        ibsUserId,
        canInitiateTransaction: walletPrivileges.canInitiateTransaction,
        canApproveTransaction: walletPrivileges.canApproveTransaction,
        canCancelTransaction: walletPrivileges.canCancelTransaction
      })

      return userWalletPrivileges;
  }

  async getUserWalletPrivileges(
    ibsUserId: string
  ) {

      const ibsUser = await this.ibsUserService.findIbsUserByIbsId(ibsUserId);

     if (!ibsUser) throw new AppInputException('User does not exist on Ibs');

      const getWalletPrivileges = await this.ibsWalletPrivilegeRepo.findOne({
        where:{
          ibsUserId,
        }
      });

      return getWalletPrivileges;
  }

  async updateUserWalletPrivilege(
   params : UpdateUserWalletPrivilegeToIbsUserDTO,
   ibsUserId : string
  ) {

    const ibsUser = await this.ibsUserService.findIbsUserByIbsId(ibsUserId);

    if (!ibsUser) throw new AppInputException('User does not exist on Ibs');

    await this.ibsWalletPrivilegeRepo.update(
      {
        status : params.status,
        canInitiateTransaction : params.canInitiateTransaction,
        canApproveTransaction : params.canApproveTransaction,
        canCancelTransaction : params.canCancelTransaction
      },
      {
        where: {
          id: params.walletPrivilegeId,
        },
      },
    );

    const userWalletPrivileges = await this.ibsWalletPrivilegeRepo.findOne({
      where:{
        ibsUserId: ibsUserId
      }
    });

    return userWalletPrivileges;
  }

  private sequelize = sequelizeFactory();

}
