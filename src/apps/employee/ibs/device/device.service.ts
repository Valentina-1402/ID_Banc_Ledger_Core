import { BadRequestException, Inject, Injectable, Logger, forwardRef } from '@nestjs/common';
import {
  APP_REPOSITORIES,
  EMPLOYEE_APP_BUCKET_NAME,
  EMPLOYEE_APP_STORAGE_PATH,
} from 'src/core/constants';
import { Op } from 'sequelize';
import { AppException, AppInputException } from 'src/core/exceptions';
// import axios from 'axios';
import { IbsUserDeviceRepository } from 'src/core/database/repositories/employee/ibs-user-device.repo';
import { IbsOrganizationMemberRepository } from 'src/core/database/repositories/employee/ibs-organization-member.repo';
import { IbsUserRepository } from 'src/core/database/repositories/employee/ibs-user.repo';
import { IbsUserService } from '../user/user.service';
import { IBS_USER_DEVICE_STATUS, IBS_USER_TYPE } from 'src/core/types/enums';
import { IBS_MEMBER_STATUS } from 'src/core/database/models/ibs-organization-members';
import { OtpService } from 'src/domain/notification/otp/otp.service';

interface MemberData {
  email: string;
  organizationId: string;
  role: string;
  firstName: string;
  lastName: string;
  memberId: string;
}

@Injectable()
export class IbsUserDeviceService {
  private readonly logger = new Logger(IbsUserDeviceService.name);
  constructor(
    @Inject(APP_REPOSITORIES.IBS_USER_DEVICE)
    private readonly ibsUserDeviceRepo: IbsUserDeviceRepository,
    @Inject(APP_REPOSITORIES.IBS_MEMBER_ORGANIZATION)
    private readonly ibsOrgMemberRepo: IbsOrganizationMemberRepository,
    @Inject(APP_REPOSITORIES.IBS_USER)
    private readonly ibsUserRepo: IbsUserRepository,
    private readonly otpService: OtpService,
    private readonly ibsUserService: IbsUserService,
  ) {}


  async createNewUserDevice(
    deviceId: string,
    ibsUserId: string,
    ibsOrganizationId: string,
    isVerified: boolean = false,
    status: string
  ) {
    try {
      const deviceCheck = await this.checkDeviceExistsAndVerified(deviceId, ibsUserId, ibsOrganizationId);

      if(!deviceCheck)
      {
        await this.ibsUserDeviceRepo.create({
          ibsOrganizationId,
          ibsUserId,
          deviceId,
          isVerified,
          status
        });
      }
      
    } catch (error) {
      throw new AppException(error);
    }
  }

  async checkDeviceExistsAndVerified(
      deviceId: string,
      ibsUserId: string,
      ibsOrganizationId: string
    ) {

        const deviceCheck = await this.ibsUserDeviceRepo.findOne({
          where: { ibsOrganizationId, ibsUserId,  deviceId, isVerified: true, status: IBS_USER_DEVICE_STATUS.ACTIVE},
        });

        if(deviceCheck != null)
        {
          return true;
        }

        return false;
    }

  async requestNewDeviceOtpVerification(
      ibsOrganizationId: string,
      ibsUserId: string,
      deviceId: string
    ) {
        const ibsAdmin = await this.ibsOrgMemberRepo.findOne({
          where: {ibsOrganizationId, role: IBS_USER_TYPE.ADMIN, status: IBS_MEMBER_STATUS.ACTIVE}
        })

        if(ibsAdmin)
        {
          let otp;
          otp = await this.otpService.sendNewMailDeviceOtp({
            emailAddress: ibsAdmin.email,
          });

          const checkDeviceExistsPending = await this.checkDeviceExistsAndPending(deviceId, ibsUserId, ibsOrganizationId)

          if(checkDeviceExistsPending)
          {
            await this.createNewUserDevice(deviceId, ibsUserId, ibsOrganizationId, false, IBS_USER_DEVICE_STATUS.PENDING);
          }


          return {
            otpId : otp.id,
            isDeviceVerified: false
          }
        }
    }

  async checkDeviceExistsAndPending(
      deviceId: string,
      ibsUserId: string,
      ibsOrganizationId: string
    ) {

        const deviceCheck = await this.ibsUserDeviceRepo.findOne({
          where: { ibsOrganizationId, ibsUserId,  deviceId, isVerified: false, status: IBS_USER_DEVICE_STATUS.PENDING},
        });

        if(deviceCheck != null)
        {
          return false;
        }

        return true;
    }

  async verifyDevice(
      ibsUserId: string,
      deviceId: string,
    ) {

        const ibsUser = await this.ibsUserService.findIbsUserByIbsId(ibsUserId);

        const deviceCheck = await this.ibsUserDeviceRepo.findOne({
          where: { ibsOrganizationId: ibsUser?.ibsOrganizationId, ibsUserId,  deviceId, isVerified: false, status: IBS_USER_DEVICE_STATUS.PENDING},
        });

        if(deviceCheck != null)
        {
          
          await this.ibsUserDeviceRepo.update(
            {
              isVerified: true,
              status: IBS_USER_DEVICE_STATUS.ACTIVE
            },
            {
              where: {
                ibsUserId,
                deviceId,
                ibsOrganizationId: ibsUser?.ibsOrganizationId
              },
            },
          );

          return true
        }

        return false;
    }
    
  async getOrganizationDevices(
    ibsOrganizationId: string
  ) {
      const devices = await this.ibsUserDeviceRepo.findAll({
        where: { ibsOrganizationId },
      });

      return devices;
  }

  async updateDevice(
    deviceStatus: string,
    deviceId: string,
  ) {

        await this.ibsUserDeviceRepo.update(
          {
            status: deviceStatus
          },
          {
            where: {
              id: deviceId
            },
          },
        );

  }
  
}
