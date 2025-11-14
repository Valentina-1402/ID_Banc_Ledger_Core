import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  forwardRef,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { jwtConstants } from '../../../../domain/auth/constants';
import {
  InviteIbsOrganizationMemberDto,
  RegisterIbsOrganizationDto,
  
} from '../dto/ibs-organization.dto';
import { extname } from 'path';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import {
  APP_REPOSITORIES,
  EMPLOYEE_APP_BUCKET_NAME,
  EMPLOYEE_APP_STORAGE_PATH,
} from 'src/core/constants';
import { Op } from 'sequelize';
import { AppException, AppInputException } from 'src/core/exceptions';
// import axios from 'axios';
import { IbsOrganizationRepository } from 'src/core/database/repositories/employee/ibs-organization.repo';
import { OrganizationService } from 'src/domain/organization/organization.service';
import { IbsUserService } from '../user/user.service';
import { ORGANIZATION_MEMBER_ROLE, ORGANIZATION_MEMBER_STATUS, IBS_USER_TYPE, IBS_USER_DEVICE_STATUS, IBS_WALLET_TYPE } from 'src/core/types/enums';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { StringUtil } from 'src/core/utils/string-util';
import { EmailService } from '../../../../domain/notification/email/email.service';
import { UserService } from '../../../../domain/user/user.service';
import { IbsOrganizationMemberRepository } from 'src/core/database/repositories/employee/ibs-organization-member.repo';
import { IBS_MEMBER_STATUS } from 'src/core/database/models/ibs-organization-members';
import { IbsAuthService } from '../auth/auth.service';
import { IbsWalletService } from '../wallet/wallet.service';
import { RoleBasedAccessControlService } from '../rbac/rbac.service';
import { IbsUserDeviceService } from '../device/device.service';
import { IbsUserRepository } from 'src/core/database/repositories/employee/ibs-user.repo';
import { sequelizeFactory } from 'src/core/database/util';

interface MemberData {
  email: string;
  organizationId: string;
  role: string;
  firstName: string;
  lastName: string;
  memberId: string;
}

@Injectable()
export class IbsOrganizationService {
  private readonly logger = new Logger(IbsOrganizationService.name);
  constructor(
    private readonly supabaseFileUploadService: SupabaseFileUploadService,
    private readonly userService: UserService,
    private readonly ibsUserService: IbsUserService,
    private readonly ibsAuthService: IbsAuthService,
    private readonly orgService: OrganizationService,
    private readonly ibsWalletService: IbsWalletService,
    @Inject(APP_REPOSITORIES.IBS_ORGANIZATION)
    private readonly ibsOrganizationRepo: IbsOrganizationRepository,
    @Inject(APP_REPOSITORIES.IBS_MEMBER_ORGANIZATION)
    private readonly ibsOrgMemberRepo: IbsOrganizationMemberRepository,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly orgRepository: OrganizationRepository,
    @Inject(APP_REPOSITORIES.IBS_USER)
    private readonly ibsUserRepo: IbsUserRepository,
    private jwtService: JwtService,
    private readonly emailService: EmailService,
    private ibsUserDeviceService: IbsUserDeviceService,
    private roleBasedAccessControlService: RoleBasedAccessControlService,
    
  ) {}

  async registerIbsOrganization(
    params: RegisterIbsOrganizationDto,
    logo: Express.Multer.File,
    deviceId: string
  ) {

    let organization;

    const organizationNameCheck = await this.orgService.findByName(params.name);

    if (organizationNameCheck) throw new AppInputException('Organization Name Already Exists');

    const ibsUser = await this.ibsUserService.findUserById(params.ownerId);

    if (!ibsUser) throw new AppInputException('User does not exist on Ibs');

    const org = await this.orgService.findByEmail(params.emailAddress);

    if (org) {
      organization = org;
    } else {
      await this.sequelize.transaction(async (trans) => {
        organization = await this.orgRepository.create({
          name: params.name,
          website: params.website,
          ownerId: params.ownerId,
          businessCode: StringUtil.generateShortUUID(),
        });
      });
    }

    // const { url } = await this.uploadFileToSupabase(logo);

    const ibsOrganization = await this.ibsOrganizationRepo.create({
        organizationId: organization?.id,
        legalName: params.legalName,
        companyName: params.companyName,
        tradingName: params.tradingName,
        tin: params.tin,
        companyDoingBusinessAddress: params.companyDoingBusinessAddress,
        emailAddress: params.emailAddress
        // companyLogo: url
    });

    if(organization)
    {
      await this.ibsUserService.setIbsOrganizationId(
        params.ownerId,
        ibsOrganization.id,
        organization.id,
      );
    }

    await this.ibsWalletService.createOrgWallet({
      ibsOrganizationId : ibsOrganization.id, 
      walletType : IBS_WALLET_TYPE.SPEND, 
      ownerId : params.ownerId,
      accountName : params.companyName,
      coreOrgId : organization?.id,
      orgName : params.companyName
    })

    const owner = await this.ibsOrgMemberRepo.findOne({
      where: {
        ibsOrganizationId: ibsOrganization.id,
        ibsUserId: ibsUser?.id,
        role: IBS_USER_TYPE.ADMIN,
      },
    });

    const coreUser = await this.userService.findUserById(params.ownerId);

    if (!owner) {
      await this.ibsOrgMemberRepo.create({
        email: coreUser.emailAddress,
        firstName: coreUser.firstName,
        lastName: coreUser.lastName,
        ibsOrganizationId: ibsOrganization.id,
        ibsUserId: ibsUser?.id,
        role: IBS_USER_TYPE.ADMIN,
        status: IBS_MEMBER_STATUS.ACTIVE
      });
    }

    await this.roleBasedAccessControlService.assignUserToRolePrivilege(ibsUser?.id, IBS_USER_TYPE.ADMIN);

    const isVerified = true;
    const ibsUserDeviceStatus = IBS_USER_DEVICE_STATUS.ACTIVE;

    await this.ibsUserDeviceService.createNewUserDevice(deviceId, ibsUser?.id, ibsOrganization.id, isVerified, ibsUserDeviceStatus);

    const response = {
      id: organization?.id,
      name: organization?.name,
      organizationId: ibsOrganization.id,
      ownerId: organization?.ownerId,
    };

    return response;
  }

  async inviteOrganizationMember(
    ibsOrganizationId: string,
    params: InviteIbsOrganizationMemberDto,
  ) {
    try {
      const ibsOrganization = await this.ibsOrganizationRepo.findOne({
        where: { id: ibsOrganizationId },
      });

      if (!ibsOrganization)
        throw new BadRequestException('ibs organization not found');

      const existingMember = await this.ibsOrgMemberRepo.findOne({
        where: { ibsOrganizationId, email: params.email },
      });

      if (existingMember) {
        throw new BadRequestException('member already exists, reinvite');
      }

      const user = await this.userService.findByEmail(params.email);

      let ibsUser;

      if (user) {
        ibsUser = await this.ibsUserService.findIbsUserByCoreUserId(user.id);
      }

      const member = await this.ibsOrgMemberRepo.create({
        ibsOrganizationId,
        email: params.email,
        role: params.role,
        status: ORGANIZATION_MEMBER_STATUS.INVITED,
        firstName: params.firstName,
        lastName: params.lastName,
        dateSent: new Date(),
        ibsUserId: ibsUser?.id || null,
      });

      const token = this.jwtService.sign(
        {
          email: params.email,
          organizationId: ibsOrganizationId,
          role: params.role,
          firstName: params.firstName,
          lastName: params.lastName,
          memberId: member.id,
        },
        { secret: jwtConstants.secret, expiresIn: '7d' },
      );

      console.log(token);

      // send invite email
      this.emailService
        .sendOrganizationInvite({
          email: params.email,
          organizationName: ibsOrganization.companyName,
          url: params.url,
          token,
        })
        .then(() => {
          this.logger.debug(`Org Invite sent to ${params.email}`);
        })
        .catch((e) => {
          console.log(e);
          this.logger.error(
            `Org Invite not sent to ${params.email}, error: ${e.message}`,
          );
        });

      return { status: 'sent' };
    } catch (error) {
      throw new AppException(error);
    }
  }

  async acceptInvite(token: string) {
    const memberData: MemberData = this.jwtService.verify(token, {
      secret: jwtConstants.secret,
    });

    const member = await this.ibsOrgMemberRepo.findOne({
      where: { id: memberData.memberId },
    });

    if (!member) throw new AppInputException('member not found');
    if (member.status === IBS_MEMBER_STATUS.ACTIVE)
      throw new AppInputException('member already active');

    const updatedMember = await member.update({
      status: IBS_MEMBER_STATUS.ACTIVE,
    });
    return updatedMember;
  }

  async rejectInvite(token: string) {
    const memberData: MemberData = this.jwtService.verify(token, {
      secret: jwtConstants.secret,
    });

    const member = await this.ibsOrgMemberRepo.findOne({
      where: { id: memberData.memberId },
    });

    if (!member) throw new AppInputException('member not found');
    if (member.status === IBS_MEMBER_STATUS.ACTIVE)
      throw new AppInputException('member already active');

    const updatedMember = await member.update({
      status: IBS_MEMBER_STATUS.REJECTED,
    });
    return updatedMember;
  }

  async completeMemberProfile(
    deviceId: string,
    memberId: string,
    params: { password: string; phoneNumber: string },
  ) {
    const member = await this.ibsOrgMemberRepo.findOne({
      where: { id: memberId, status: IBS_MEMBER_STATUS.ACTIVE },
    });

    if (!member)
      throw new AppInputException(
        'member not found or invite not yet accepted',
      );

    const coreOrgData = await this.ibsOrganizationRepo.findByPk(
      member.ibsOrganizationId,
    );

    if (!coreOrgData)
      throw new AppInputException('member does not belong to an organization');

    const memberData = {
      emailAddress: member.email,
      password: params.password,
      firstName: member.firstName,
      lastName: member.lastName,
      phoneNumber: params.phoneNumber,
      userRole: member.role
    };

    const user = await this.ibsAuthService.registerIbsUser(memberData);

    await this.roleBasedAccessControlService.assignUserToRolePrivilege(user.ibsUserId, member.role);

    await this.ibsUserDeviceService.createNewUserDevice(deviceId, user.ibsUserId, member.ibsOrganizationId, false, IBS_USER_DEVICE_STATUS.PENDING);

    await member.update({
      ibsUserId: user.ibsUserId,
    });

    await this.ibsUserRepo.update(
      {
        ibsOrganizationId: member.ibsOrganizationId,
        organizationId: coreOrgData.id,
      },
      {
        where: {
          id: member.ibsUserId,
        },
      },
    );

    return user;
  }

  async getMemberById(memberId: string) {

    const member = await this.ibsOrgMemberRepo.findOne({
      where: { id: memberId }
    });

    if (!member) throw new AppInputException('cannot find member');
    
    const ibsUser = await this.ibsUserService.findIbsUserByIbsId(
      member.ibsUserId,
    );

    if(!ibsUser) throw new AppInputException('Ibs User associated with member not found');

    const coreUser = await this.userService.findById(ibsUser.userId);

    return {
      member,
      ibsUser,
      coreUser,
    };
  }

  async checkMemberRole(ibsUserId: string, ibsOrganizationId: string)
  {
    const memberRole = await this.ibsOrgMemberRepo.findOne({
      where: { ibsUserId, ibsOrganizationId },
    });

    return memberRole;
  }

  private async uploadFileToSupabase(file: Express.Multer.File) {
    const clientInstance = this.supabaseFileUploadService.getClientInstance();

    const getBucket = await clientInstance.storage.getBucket(
      EMPLOYEE_APP_BUCKET_NAME,
    );
    if (getBucket.data == null) {
      await clientInstance.storage.createBucket(EMPLOYEE_APP_BUCKET_NAME, {
        public: true,
      });
    }
    const fileExtension = extname(file.originalname);
    const response = await this.supabaseFileUploadService.uploadFile({
      bucketName: EMPLOYEE_APP_BUCKET_NAME,
      contentType: file.mimetype,
      fileExtension,
      filePath: file.path,
      storagePath: EMPLOYEE_APP_STORAGE_PATH,
    });
    return { url: response.url };
  }


  private sequelize = sequelizeFactory();
}
