/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-useless-escape */
import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { FamilyRepository } from 'src/core/database/repositories/family/family.repo';
import { LittleAppOrganizationRepository } from 'src/core/database/repositories/little/little-app-organization.repo';
import { LittleAppUserRepository } from 'src/core/database/repositories/little/little-app-user.repo';
import { AppInputException } from 'src/core/exceptions';
import {
  LITTLE_APP_SCHOOL_ESTIMATED_POPULATION,
  LITTLE_APP_WALLET_TYPE,
  LITTLE_APP_USER_ROLE,
  LITTLE_APP_USER_STATUS,
} from 'src/core/types/enums/little.app.enums';
import { FamilyService } from 'src/domain/family/family.service';
import { OrganizationService } from 'src/domain/organization/organization.service';
import { UserService } from 'src/domain/user/user.service';
import { LittleWalletService } from '../wallet/wallet.service';
import {
  LittleLoginDto,
  LittleLoginParentInfoDto,
  LittleLoginResponse,
  OnboardChildOnLittleDto,
  OnboardChildOnLittleResponse,
  OnboardStaffOnLittleDto,
  OnboardStaffOnLittleResponse,
  OpenOnboardChildOnLittleResponseDto,
  OpenOnboardParentOnLittleDto,
  OpenOnboardParentOnLittleResponseDto,
} from '../dto/onboard.dto';
import { SvixIntegrationEventBusService } from 'src/domain/notification/event/svix/svix-integration-event-bus.service';
import { ChildOnboardedEvent } from 'src/core/events/little-app/ChildOnboarded.event';
import { UserRepresentation } from 'src/core/types/models/user.representation';
import { AuthService } from 'src/domain/auth/auth.service';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { OnEvent } from '@nestjs/event-emitter';
import { ChatService } from 'src/domain/notification/chat/chat.service';
import { CheckParentOnLittleDto } from '../dto/little.dto';
import { FamilyMemberRepository } from 'src/core/database/repositories/family/family-member.repo';
import { ParentOnboardedEvent } from 'src/core/events/little-app/ParentOnboarded.event';
import { ResetPasswordDto } from 'src/domain/auth/auth.dto';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { StaffOnboardedEvent } from 'src/core/events/little-app/StaffOnboarded.event';
import { LittleAppWalletRepository } from 'src/core/database/repositories/little/little-app-wallet.repo';
// import { DocumentsVerificationsService } from 'src/domain/kyc-service/documents-verifications/documents-verifications.service';

@Injectable()
export class OnboardService {
  DEFAULT_PASSWORD = 'Password123';

  constructor(
    @Inject(APP_REPOSITORIES.LITTLE_APP_ORGANIZATION)
    private readonly littleOrgRepo: LittleAppOrganizationRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_USER)
    private readonly littleUserRepo: LittleAppUserRepository,
    @Inject(APP_REPOSITORIES.FAMILY)
    private readonly familyRepo: FamilyRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(APP_REPOSITORIES.FAMILY_MEMBER)
    private readonly familyMemberRepo: FamilyMemberRepository,
    private readonly userService: UserService,
    private readonly familyService: FamilyService,
    private readonly walletService: WalletService,
    private readonly organizationService: OrganizationService,
    private readonly littleWalletService: LittleWalletService,
    private readonly svixEventBusServcie: SvixIntegrationEventBusService,
    private authService: AuthService, // private readonly docVerificationService: DocumentsVerificationsService,
    private readonly chatService: ChatService,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_WALLET)
    private readonly littleAppWalletRepo: LittleAppWalletRepository,
  ) {}
  async registerOrganization(params: {
    organizationId: string;
    schoolType: string;
    estimatedPopulation: LITTLE_APP_SCHOOL_ESTIMATED_POPULATION;
    shouldCreateSettlementWallet: boolean;
    bvn?: string;
    nin?: string;
  }): Promise<{
    id: string;
    settlementWallet?: {
      accountNumber: string;
      walletId: string;
      littleWalletId: string;
    };
  }> {
    const organization = await this.organizationService.findById(
      params.organizationId,
    );

    if (!organization) {
      throw new AppInputException('Invalid organization ID');
    }

    if (!organization.ownerId) {
      throw new AppInputException('Invalid Organization owner ID');
    }

    const existed = await this.littleOrgRepo.findOne({
      where: {
        organizationId: params.organizationId,
      },
    });

    if (existed) {
      throw new AppInputException('Organization already added to little');
    }

    const slugStr = organization.name
      .toLocaleLowerCase()
      .trim()
      .replace(/\s+/g, '')
      .replace(/(\r\n|\n|\r)/gm, '')
      .replace(/[\s~`!@#$%^&*(){}\[\];:"'<,.>?\/\\|+=]/g, '');
    const slugNum = Math.floor(Math.random() * 10000);

    const org = await this.littleOrgRepo.create({
      ...params,
      slug: `${slugNum}-${slugStr}`,
    });

    if (params.shouldCreateSettlementWallet) {
      const settlementWallet =
        await this.littleWalletService.createOrganizationSettlementWallet({
          accountName: `${organization.name} - Settlement wallet`,
          ownerId: organization.ownerId,
          organizationId: organization.id,
          littleOrgId: org.id,
          bvn: params.bvn,
          nin: params.nin,
        });

      return {
        id: org.id,
        settlementWallet,
      };
    }

    return {
      id: org.id,
    };
  }

  async registerOrganizationWithExistingWallet(params: {
    organizationId: string;
    schoolType: string;
    estimatedPopulation: LITTLE_APP_SCHOOL_ESTIMATED_POPULATION;
    walletId: string;
  }): Promise<{
    id: string;
    settlementWallet: {
      accountNumber: string;
      walletId: string;
      littleWalletId: string;
    };
  }> {
    const organization = await this.organizationService.findById(
      params.organizationId,
    );

    if (!organization) {
      throw new AppInputException('Invalid organization ID');
    }

    if (!organization.ownerId) {
      throw new AppInputException('Invalid Organization owner ID');
    }

    const existed = await this.littleOrgRepo.findOne({
      where: {
        organizationId: params.organizationId,
      },
    });

    if (existed) {
      throw new AppInputException('Organization already added to little');
    }

    const org = await this.littleOrgRepo.create({
      ...params,
    });

    const settlementWallet =
      await this.littleWalletService.createOrganizationSettlementWalletWithExistingWalletId(
        {
          accountName: `${organization.name} - Settlement wallet`,
          ownerId: organization.ownerId,
          organizationId: organization.id,
          littleOrgId: org.id,
          walletId: params.walletId,
        },
      );

    return {
      id: org.id,
      settlementWallet,
    };
  }

  async registerUser(params: {
    userId: string;
    familyId: string;
    userRole: LITTLE_APP_USER_ROLE;
    littleOrganizationId?: string;
    sex?: string;
    dob?: string;
  }): Promise<{
    id: string;
  }> {
    const filter: {
      userId: string;
      littleOrganizationId?: string;
      sex?: string;
      dob?: string;
    } = {
      userId: params.userId,
    };
    let organizationId: string | undefined = undefined;

    if (params.userRole === LITTLE_APP_USER_ROLE.CHILD) {
      if (!params.sex && !params.dob) throw new AppInputException('Sex and Dob are required for child');
      filter.sex = params.sex?.toLowerCase();
      filter.dob = params.dob;
    }

    if (params.littleOrganizationId) {
      const orgRegisteredOnLittle = await this.littleOrgRepo.findOne({
        where: {
          id: params.littleOrganizationId,
        },
      });

      if (!orgRegisteredOnLittle) {
        throw new AppInputException(
          'Organization is not yet added to little!!!',
        );
      }
      filter.littleOrganizationId = params.littleOrganizationId;
      organizationId = orgRegisteredOnLittle.organizationId;
    }

    const userExisted = await this.littleUserRepo.findOne({
      where: filter,
    });

    if (userExisted) {
      // throw new AppInputException('User already registered on little');
      return {
        id: userExisted.id,
      };
    }

    const family = await this.familyRepo.findOne({
      where: {
        id: params.familyId,
      },
    });

    if (!family) {
      throw new AppInputException('Invalid family ID!!!');
    }

    const user = await this.littleUserRepo.create({
      ...params,
      organizationId,
      status: LITTLE_APP_USER_STATUS.ACTIVE,
    });

    return {
      id: user.id,
    };
  }

  async addUserToLittle(params: {
    userId: string;
    familyId: string;
    userRole: LITTLE_APP_USER_ROLE;
    littleOrganizationId: string;
    sex?: string;
    dob?: string;
  }): Promise<{
    id: string;
  }> {
    const filter: {
      userId: string;
      littleOrganizationId?: string;
      sex?: string;
      dob?: string;
    } = {
      userId: params.userId,
    };
    let organizationId: string | undefined = undefined;

    if (params.userRole === LITTLE_APP_USER_ROLE.CHILD) {
      if (!params.sex && !params.dob) throw new AppInputException('Sex and Dob are required for child');
      filter.sex = params.sex?.toLowerCase();
      filter.dob = params.dob;
    }

    if (params.littleOrganizationId) {
      const orgRegisteredOnLittle = await this.littleOrgRepo.findOne({
        where: {
          id: params.littleOrganizationId,
        },
      });

      if (!orgRegisteredOnLittle) {
        throw new AppInputException(
          'Organization is not yet added to little!!!',
        );
      }
      // filter.littleOrganizationId = params.littleOrganizationId;
      organizationId = orgRegisteredOnLittle.organizationId;
    }

    const userExisted = await this.littleUserRepo.findOne({
      where: filter,
    });

    if (userExisted) {
      throw new AppInputException('User already registered on little');
    }

    const family = await this.familyRepo.findOne({
      where: {
        id: params.familyId,
      },
    });

    if (!family) {
      throw new AppInputException('Invalid family ID!!!');
    }

    const userMod = await this.userService.findById(params.userId);

    if (!userMod) {
      throw new AppInputException('Invalid User ID');
    }

    if (params.userRole === LITTLE_APP_USER_ROLE.PARENT) {
      if (!userMod.emailAddress && !userMod.phoneNumber) {
        throw new AppInputException(
          'Parent User must have either email address or phone number',
        );
      }
    }

    const members = await this.familyService.getFamilyMembers(params.familyId);

    if (!members.some((fm) => fm.userId === params.userId)) {
      const familyUserTypes = await this.familyService.getFamilyUserTypes();
      await this.familyService.addFamilyMember({
        userTypeId: familyUserTypes.family_user_types[0].id,
        familyId: params.familyId,
        firstName: userMod.firstName ?? '',
        lastName: userMod.lastName ?? '',
        age: 20,
      });
    }

    const user = await this.littleUserRepo.create({
      ...params,
      organizationId,
      status: LITTLE_APP_USER_STATUS.ACTIVE,
    });

    const wallet = await this.walletRepo.findOne({
      where: {
        ownerId: params.userId,
      },
    });

    if (params.userRole === LITTLE_APP_USER_ROLE.PARENT && wallet) {
      await this.littleWalletService.createLittleParentWalletWithExistingWalletId(
        {
          littleParentUserId: user.id,
          accountName: `Little - ${userMod.firstName}`,
          walletId: wallet.id,
        },
      );
    } else if (params.userRole === LITTLE_APP_USER_ROLE.CHILD && wallet) {
      const parentUser = await this.littleUserRepo.findOne({
        where: {
          familyId: family.id,
          userRole: LITTLE_APP_USER_ROLE.PARENT,
        },
      });

      if (parentUser) {
        const parentWallets =
          await this.littleWalletService.getLittleUserWallets2(
            parentUser.userId,
          );

        if (parentWallets[0]) {
          await this.littleWalletService.createLittleSubWalletWithExistingWalletId(
            {
              parentWalletId: parentWallets[0].walletId,
              accountName: `Little - ${userMod.firstName}`,
              walletId: wallet.id,
              littleChildId: user.id,
              littleOrganizationId: params.littleOrganizationId,
              type: LITTLE_APP_WALLET_TYPE.CHILD_SPEND_WALLET,
            },
          );
        }
      }
    }

    return {
      id: user.id,
    };
  }

  @OnEvent('little.add.user')
  async handleAddUserToLittle(params: {
    userId: string;
    organizationId: string;
  }): Promise<{
    id: string;
  }> {
    const littleUser = await this.littleUserRepo.findOne({
      where: {
        userId: params.userId,
      },
    });

    const littleOrg = await this.littleOrgRepo.findOne({
      where: {
        organizationId: params.organizationId,
      },
    });

    if (!littleOrg) {
      throw new AppInputException(
        `Organization with id: ${params.organizationId} is not on little`,
      );
    }

    if (littleUser) {
      if (littleOrg && littleOrg.organizationId !== params.organizationId) {
        await this.changeStudentSchool({
          littleUserId: littleUser.id,
          newOrganizationId: params.organizationId,
          changeWalletOrg: true,
        });
      }

      return {
        id: littleUser.id,
      };
    } else {
      // get family
      const family = await this.familyService.getFamilyByUserId(params.userId);

      if (!family) {
        throw new AppInputException('User does not have a family');
      }

      const familyMembers = await this.familyService.getFamilyMembers(
        family.id,
      );

      for (const fm of familyMembers) {
        try {
          if (fm.userId !== params.userId) {
            const user = await this.userService.findUserById(fm.userId);
            const isParent =
              user.emailAddress && user.phoneNumber ? true : false;

            if (isParent) {
              await this.addUserToLittle({
                littleOrganizationId: littleOrg.id,
                userId: fm.userId,
                familyId: family.id,
                userRole: LITTLE_APP_USER_ROLE.PARENT,
              });
            }
          }
        } catch (e) {
          console.log(e);
        }
      }

      const lUser = await this.addUserToLittle({
        littleOrganizationId: littleOrg.id,
        userId: params.userId,
        familyId: family.id,
        userRole: LITTLE_APP_USER_ROLE.CHILD,
      });

      return {
        id: lUser.id,
      };
    }
  }

  async onboardUserOnLittle(params: {
    littleOrganizationId: string;
    classroomId?: string;
    child: {
      userId?: string;
      registrationInfo?: {
        emailAddress?: string;
        firstName?: string;
        lastName?: string;
        phoneNumber?: string;
      };
      gender: string;
      dob: string;
    };
    parent: {
      userId?: string;
      familyId?: string;
      registrationInfo?: {
        emailAddress: string;
        familyName: string;
        familyDescription: string;
        firstName: string;
        lastName?: string;
        phoneNumber?: string;
        bvn?: string;
        nin?: string;
      };
    };
  }): Promise<{
    familyId: string;
    littleParentId: string;
    littleChildId: string;
    childWalletId: string;
  }> {
    const orgRegisteredOnLittle = await this.littleOrgRepo.findOne({
      where: {
        id: params.littleOrganizationId,
      },
    });

    if (!orgRegisteredOnLittle) {
      throw new AppInputException('Organization is not yet added to little!!!');
    }

    if (!params.child.userId && !params.child.registrationInfo) {
      throw new AppInputException(
        'At least, child user ID or registration info is required!!!',
      );
    }

    // handle parent
    const parentInfo = await this.onboardParentOnLittle({
      parent: params.parent,
      littleOrganizationId: params.littleOrganizationId,
    });

    // handle child
    const childInfo = await this.onboardChildOnLittleWithParentInfo({
      littleOrganizationId: params.littleOrganizationId,
      parentInfo: parentInfo,
      ...params.child,
      sex: params.child.gender,
      dob: params.child.dob,
    });

    return {
      littleParentId: parentInfo.littleParentId,
      littleChildId: childInfo.littleUserId,
      childWalletId: childInfo.childWallet.walletId,
      familyId: parentInfo.familyId,
    };
  }

  async onboardParentOnLittle(params: {
    littleOrganizationId: string;
    parent: {
      userId?: string;
      familyId?: string;
      registrationInfo?: {
        emailAddress: string;
        familyName: string;
        familyDescription: string;
        firstName: string;
        lastName?: string;
        phoneNumber?: string;
        bvn?: string;
        nin?: string;
      };
      // nin: string;
      // bvn?: string;
      // dob: string;
    };
  }): Promise<{
    familyId: string;
    littleParentId: string;
    userId: string;
    parentWallet: {
      accountNumber: string;
      walletId: string;
      littleWalletId: string;
    };
  }> {
    if (!params.parent.userId && !params.parent.registrationInfo) {
      throw new AppInputException(
        'At least, parent user ID or registration info is required!!!',
      );
    }

    if (params.parent.userId && !params.parent.familyId) {
      throw new AppInputException(
        'Family ID is required when parent ID is given!!!',
      );
    }

    // if (params.parent.nin && !params.parent.dob) {
    //   throw new AppInputException('Date of birth required when NIN is given');
    // }

    // if (params.parent.nin) {
    //   const resp = await this.docVerificationService.verifyNinOrVnin({
    //     ninOrVnin: params.parent.nin,
    //     customerReference:
    //       params.parent.userId ??
    //       params.parent.registrationInfo?.emailAddress ??
    //       '',
    //   });

    //   if (resp.status === 'successful') {
    //     //
    //   }
    // }

    let familyId = '';
    let littleParentId = '';
    let userId = '';
    let parentFirstName = '';

    if (params.parent.userId) {
      const parentUser = await this.userService.findById(params.parent.userId);

      if (!parentUser) {
        throw new AppInputException('Invalid Parent User!!!');
      }

      const family = await this.familyRepo.findOne({
        where: {
          id: params.parent.familyId,
        },
      });

      if (!family) {
        throw new AppInputException('Invalid family ID');
      }

      familyId = family.id;
      parentFirstName = parentUser.firstName ?? '';

      const littleParent = await this.registerUser({
        littleOrganizationId: params.littleOrganizationId,
        userId: parentUser.id,
        familyId: family.id,
        userRole: LITTLE_APP_USER_ROLE.PARENT,
      });

      littleParentId = littleParent.id;
      userId = parentUser.id;
    } else if (params.parent.registrationInfo) {
      const userExists = await this.userService.findByEmailOrPhoneNumber({
        emailAddress: params.parent.registrationInfo.emailAddress,
        phoneNumber: params.parent.registrationInfo.phoneNumber,
      });

      let parentUser: UserRepresentation | undefined = undefined;

      if (!userExists) {
        const parentUsr = await this.userService.createUser({
          emailAddress: params.parent.registrationInfo.emailAddress,
          phoneNumber: params.parent.registrationInfo.phoneNumber,
          firstName: params.parent.registrationInfo.firstName,
          lastName: params.parent.registrationInfo.lastName,
          password: this.DEFAULT_PASSWORD,
        });

        if (!parentUsr) {
          throw new AppInputException('Could not create parent user!!!');
        }

        parentUser = parentUsr;
      } else {
        parentUser = userExists;
      }

      const familyExists = await this.familyService.getFamilyByUserId(
        parentUser.id,
      );

      if (familyExists) {
        familyId = familyExists.dataValues.id;
      } else {
        const familyResponse = await this.familyService.create({
          familyName: params.parent.registrationInfo.familyName,
          familyDescription: params.parent.registrationInfo.familyDescription,
          userId: parentUser.id,
        });

        if (!familyResponse) {
          throw new AppInputException('Unable to create family!!!');
        }

        familyId = familyResponse.id;
      }

      parentFirstName = params.parent.registrationInfo.firstName;

      const littleParent = await this.registerUser({
        littleOrganizationId: params.littleOrganizationId,
        userId: parentUser.id,
        familyId: familyId,
        userRole: LITTLE_APP_USER_ROLE.PARENT,
      });

      littleParentId = littleParent.id;
      userId = parentUser.id;
    }

    const parentWallet =
      await this.littleWalletService.createLittleParentWallet({
        littleParentUserId: littleParentId,
        accountName: `Little - ${parentFirstName}`,
        nin: params.parent.registrationInfo?.nin,
        bvn: params.parent.registrationInfo?.bvn,
      });

    return {
      familyId,
      littleParentId,
      userId,
      parentWallet,
    };
  }

  async onboardParentOnLittleWithExistingWallet(params: {
    littleOrganizationId: string;
    parent: {
      userId: string;
      familyId: string;
    };
    walletId: string;
  }): Promise<{
    familyId: string;
    littleParentId: string;
    parentWallet: {
      accountNumber: string;
      walletId: string;
      littleWalletId: string;
    };
  }> {
    if (params.parent.userId && !params.parent.familyId) {
      throw new AppInputException(
        'Family ID is required when parent ID is given!!!',
      );
    }

    let familyId = '';
    let littleParentId = '';
    let parentFirstName = '';

    const parentUser = await this.userService.findById(params.parent.userId);

    if (!parentUser) {
      throw new AppInputException('Invalid Parent User!!!');
    }

    const family = await this.familyRepo.findOne({
      where: {
        id: params.parent.familyId,
      },
    });

    if (!family) {
      throw new AppInputException('Invalid family ID');
    }

    familyId = family.id;
    parentFirstName = parentUser.firstName ?? '';

    const littleParent = await this.registerUser({
      littleOrganizationId: params.littleOrganizationId,
      userId: parentUser.id,
      familyId: family.id,
      userRole: LITTLE_APP_USER_ROLE.PARENT,
    });

    littleParentId = littleParent.id;
    const parentWallet =
      await this.littleWalletService.createLittleParentWalletWithExistingWalletId(
        {
          littleParentUserId: littleParentId,
          accountName: `Little - ${parentFirstName}`,
          walletId: params.walletId,
        },
      );

    return {
      familyId,
      littleParentId,
      parentWallet,
    };
  }

  async onboardChildOnLittle(
    params: OnboardChildOnLittleDto,
  ): Promise<OnboardChildOnLittleResponse> {
    const littleParentId = params.littleParentId;
    const littleParent = await this.littleUserRepo.findOne({
      where: {
        id: littleParentId,
      },
    });

    if (!littleParent) {
      throw new AppInputException('Invalid little parent ID');
    }

    if (params.littleOrganizationId !== littleParent.littleOrganizationId) {
      throw new AppInputException(
        'Parent organization does not match litlle parent id organization',
      );
    }

    const parentWallet = await this.littleWalletService.getLittleParentWallet(
      littleParentId, 
      {
        createWallet: true,
        bvn: params.bvn,
        nin: params.nin,
      }
    );

    const parentInfo = {
      familyId: littleParent.familyId,
      littleParentId: littleParent.id,
      userId: littleParent.userId,
      parentWallet: {
        accountNumber: parentWallet.accountNumber,
        walletId: parentWallet.walletId,
        littleWalletId: parentWallet.littleWalletId,
      },
    };

    if (params.pin && params.userId) {
      await this.userService.updateUserPin({
        userId: params.userId,
        pin: params.pin,
      });
    }

    // update dob and gender
    const user = await this.userRepository.findByPk(params.userId);
    if (user) {
      user.sex = params.gender ?? user.sex;
      user.dob = params.dob ?? user.dob;
      await user.save();
    }
    
    const resp = await this.onboardChildOnLittleWithParentInfo({
      littleOrganizationId: params.littleOrganizationId,
      parentInfo,
      userId: params.userId,
      registrationInfo: params.registrationInfo,
      sex: params.gender,
      dob: params.dob,
    });

    return resp;
  }

  async onboardStaffOnLittle(params: OnboardStaffOnLittleDto): Promise<OnboardStaffOnLittleResponse> {
    // validate little org
    const littleOrg = await this.littleOrgRepo.findOne({
      where: {
        id: params.littleOrganizationId,
      },
    });

    if (!littleOrg) {
      throw new AppInputException('Little organization not found');
    }

    if (!params.userId && !params.registrationInfo) throw new AppInputException('User ID or registration info is required');

    let user = undefined;
    if (params.userId) {
      user = await this.userService.findById(params.userId);
    } else if (params.registrationInfo) {
      user = await this.userService.findByEmailOrPhoneNumber(params.registrationInfo);
      if (!user) {
        user = await this.userService.createUser(params.registrationInfo);
      }
    }

    if (!user) throw new AppInputException('User not found');
    
    // check if user is already a staff member on little
    const staffMember = await this.littleUserRepo.findOne({
      where: {
        userId: user.id,
        userRole: LITTLE_APP_USER_ROLE.STAFF,
      },
    });

    if (staffMember) {
      throw new AppInputException('User is already a staff member on little');
    }

    const littleStaff = await this.littleUserRepo.create({
      userId: user.id,
      organizationId: littleOrg.organizationId,
      littleOrganizationId: littleOrg.id,
      userRole: LITTLE_APP_USER_ROLE.STAFF,
      status: LITTLE_APP_USER_STATUS.ACTIVE,
    });

    if (params.pin) {
      await this.userService.updateUserPin({
        userId: user.id,
        pin: params.pin,
      });
    }

    const userPayload: any = { gender: params.gender };

    if (params.nin) {
      userPayload.nin = params.nin;
    }

    await this.userRepository.update(userPayload, {
      where: {
        id: user.id,
      },
    });

    const fullName = `${user.firstName} ${user.middleName ?? ''} ${user.lastName ?? ''}`.replace(/[\s]{2}/g, ' ');

    // create spend wallet for staff
    const staffWallet =
      await this.walletService.createNubanOrInternalWalletOnDev({
        ownerId: user.id,
        organizationId: littleOrg.organizationId,
        accountName: `Little - Staff - ${fullName}`,
        currency: 'NGN',
      });

    const littleWallet =await this.littleAppWalletRepo.create({
      walletId: staffWallet.walletId,
      littleUserId: littleStaff.id,
      type: LITTLE_APP_WALLET_TYPE.STAFF_SPEND_WALLET,
    });

    const staffOnboardedEvent = new StaffOnboardedEvent({
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      phoneNumber: user.phoneNumber ?? '',
      emailAddress: user.emailAddress,
      littleStaffId: littleStaff.id,
      userId: user.id,
    });
    await this.svixEventBusServcie.publish(staffOnboardedEvent);

    return {
      littleStaffId: littleStaff.id,
      userId: user.id,
      staffWallet: {
        accountNumber: staffWallet.accountNumber,
        walletId: staffWallet.walletId,
        littleWalletId: littleWallet.id,
        nubanAccountNumber: staffWallet.nubanAccountNumber,
      },
    }
  }

  async onboardChildOnLittleWithExistingWallet(params: {
    littleOrganizationId: string;
    littleParentId: string;
    userId: string;
    walletId: string;
    gender: string;
    dob: string;
    nin?: string;
    bvn?: string;
  }): Promise<OnboardChildOnLittleResponse> {
    const littleParentId = params.littleParentId;
    const littleParent = await this.littleUserRepo.findOne({
      where: {
        id: littleParentId,
      },
    });

    if (!littleParent) {
      throw new AppInputException('Invalid little parent ID');
    }

    if (params.littleOrganizationId !== littleParent.littleOrganizationId) {
      throw new AppInputException(
        'Parent organization does not match litlle parent id organization',
      );
    }

    const parentWallet = await this.littleWalletService.getLittleParentWallet(
      littleParentId,
      {
        createWallet: true,
        bvn: params.bvn,
        nin: params.nin,
      }
    );

    const parentInfo = {
      familyId: littleParent.familyId,
      littleParentId: littleParent.id,
      parentWallet: {
        accountNumber: parentWallet.accountNumber,
        walletId: parentWallet.walletId,
        littleWalletId: parentWallet.littleWalletId,
      },
    };

    return this.onboardChildOnLittleWithParentInfoAndExistingWallet({
      littleOrganizationId: params.littleOrganizationId,
      parentInfo,
      userId: params.userId,
      walletId: params.walletId,
      sex: params.gender,
      dob: params.dob,
    });
  }

  async littleLogin(params: LittleLoginDto): Promise<LittleLoginResponse> {
    if (params.password === this.DEFAULT_PASSWORD) {
      throw new AppInputException('Change Default Password');
    }

    const loginData = await this.authService.login(params);

    const littleUser = await this.littleUserRepo.findOne({
      where: {
        userId: loginData.userId,
      },
    });
    

    if (!littleUser) {
      throw new AppInputException('User not a member of little');
    }

    await this.littleUserRepo.update({deviceToken: params.deviceToken}, {
      where: {
        userId: loginData.userId
      },
    })

    const parentInfo: LittleLoginParentInfoDto = {
      fullName: '',
      emailAddress: '',
      phoneNumber: '',
      gender: '',
      dob: '',
      role: '',
      bvn: ''
    };

    if (littleUser.userRole === LITTLE_APP_USER_ROLE.PARENT) {
      const user = await this.userService.findById(littleUser.userId);
      if (user) {
        parentInfo.fullName = `${user.firstName} ${user.middleName ?? ''} ${user.lastName ?? ''}`.replace(/[\s]{2}/g, ' ');
        parentInfo.emailAddress = user.emailAddress;
        parentInfo.gender = user.sex ?? '';
        parentInfo.phoneNumber = user.phoneNumber ?? '';
        parentInfo.role = (parentInfo.gender == 'female' ? 'Mother' : (parentInfo.gender == 'male' ? 'Father' : ''));
      }
    }

    return {
      accessToken: loginData.accessToken,
      refreshToken: loginData.refreshToken,
      littleUserId: littleUser.id,
      familyId: littleUser.familyId,
      userId: loginData.userId,
      organizationId: littleUser.organizationId ?? '',
      littleOrganizationId: littleUser.littleOrganizationId ?? '',
      parent: parentInfo,
    };
  }

  async otpLogin(params: {
    phoneNumber: string;
    otp: string;
    otpId: string;
    deviceToken?: string;
  }): Promise<LittleLoginResponse> {
    const loginData = await this.authService.otpLogin(
      params.phoneNumber,
      params.otp,
      params.otpId,
    );

    const littleUser = await this.littleUserRepo.findOne({
      where: {
        userId: loginData.userId,
      },
    });

    if (!littleUser) {
      throw new AppInputException('User not a member of little');
    }

    await this.littleUserRepo.update({deviceToken: params.deviceToken}, {
      where: {
        userId: loginData.userId
      },
    })

    return {
      accessToken: loginData.accessToken,
      refreshToken: loginData.refreshToken,
      littleUserId: littleUser.id,
      familyId: littleUser.familyId,
      userId: loginData.userId,
      organizationId: littleUser.organizationId ?? '',
      littleOrganizationId: littleUser.littleOrganizationId ?? '',
    };
  }

  async changeStudentSchool(params: {
    littleUserId: string;
    newOrganizationId: string;
    changeWalletOrg: boolean;
  }): Promise<void> {
    // TODO: change user school ID here
    // 2. change all user's wallet org Id

    const newOrg = await this.littleOrgRepo.findOne({
      where: {
        organizationId: params.newOrganizationId,
      },
    });

    if (!newOrg) {
      throw new AppInputException('Organization is not on little');
    }

    const littleUser = await this.littleUserRepo.findByPk(params.littleUserId);

    if (!littleUser) {
      throw new AppInputException('Invalid Little User ID');
    }

    littleUser.organizationId = params.newOrganizationId;
    littleUser.littleOrganizationId = newOrg.id;

    await littleUser.save();

    if (params.changeWalletOrg) {
      const wallets = await this.walletRepo.findAll({
        where: {
          ownerId: littleUser.userId,
        },
      });

      for (const wallet of wallets) {
        wallet.organizationId = params.newOrganizationId;
        await wallet.save();
      }
    }
  }

  async sendMailForgotPasswordOtp(params: {
    emailAddress?: string;
    phoneNumber?: string;
  }): Promise<{
    otp: string;
    id: string;
  }> {
    if (!params.emailAddress && !params.phoneNumber) {
      throw new BadRequestException('Email Address or Phone Number required!');
    }
    const user = await this.userService.findByEmailOrPhoneNumber(params);
    if (!user) {
      throw new AppInputException('User does not exists!');
    }

    const littleUser = await this.littleUserRepo.findOne({
      where: {
        userId: user.id,
      },
    });

    if (!littleUser) {
      throw new AppInputException('User not a member of little');
    }

    const otpData = await this.authService.sendMailForgotPasswordOtp(params);

    if (user.phoneNumber) {
      const message = [
        '💰 Little OTP Alert',
        '',
        'Hello,',
        '',
        `To reset your password, please use this OTP code: *${otpData.otp}* to proceed.`,
        '',
        `If this wasn't initiated by you please ignore.`,
        '',
        'Best regards, Little Team 💚',
      ];

      // send to whatsapp
      await this.chatService.sendWhatsAppMessage(
        user.phoneNumber,
        this.chatService.formatMessage(message),
      );
    }

    return otpData;
  }

  async resetPassword(params:ResetPasswordDto): Promise<LittleLoginResponse> {
    const user = await this.userService.findByEmailOrPhoneNumber({
      emailAddress: params.emailAddress,
      phoneNumber: params.phoneNumber,
    });
    if (!user) {
      throw new AppInputException('User does not exists!');
    }

    const littleUser = await this.littleUserRepo.findOne({
      where: {
        userId: user.id,
      },
    });

    if (!littleUser) {
      throw new AppInputException('User not a member of little');
    }

    await this.authService.resetPassword({
      emailAddress: user.emailAddress,
      newPassword: params.newPassword,
      otpIdentifier: params.otpIdentifier,
      otpCode: params.otpCode,
    });

    return await this.littleLogin({
      password: params.newPassword,
      email: params.emailAddress,
      phone: params.phoneNumber,
    });
  }

  async checkAndAddIfParentIsNotOnLittle(params: CheckParentOnLittleDto) {
    const user = await this.userService.findByEmailOrPhoneNumber({
      emailAddress: params.email,
      phoneNumber: params.phone,
    });
    if (!user) throw new AppInputException('User not found.');
    const littleParent = await this.littleUserRepo.findOne({
      where: {
        userId: user.id,
        userRole: LITTLE_APP_USER_ROLE.PARENT,
      },
    });
    if (!littleParent) {
      const familyMember = await this.familyMemberRepo.findOne({
        where: {
          userId: user.id,
        },
      });
      if (!familyMember)
        throw new AppInputException('Parent does not belong to a family yet');
      const familyId = familyMember.familyId;
      const littleUser = await this.littleUserRepo.findOne({
        where: {
          familyId,
        },
      });
      const organizationId = littleUser ? littleUser.organizationId : '';
      const littleOrganizationId = littleUser
        ? littleUser.littleOrganizationId
        : '';

      // add parent
      const parentCreated = await this.littleUserRepo.create({
        userId: user.id,
        familyId,
        organizationId,
        littleOrganizationId,
        userRole: LITTLE_APP_USER_ROLE.PARENT,
      });

      const parentWallet =
        await this.littleWalletService.createLittleParentWallet({
          littleParentUserId: parentCreated.id,
          accountName: `Little - ${user.firstName}`,
        });

      return {
        familyId,
        littleParentId: parentCreated.id,
        userId: user.id,
        parentWallet,
      };
    } else {
      return {
        familyId: littleParent.familyId,
        littleParentId: littleParent.id,
        userId: user.id,
      };
    }
  }

  async checkIfParentIsOnLittleAndSendOtp(params: CheckParentOnLittleDto) {
    const user = await this.userService.findByEmailOrPhoneNumber({
      emailAddress: params.email,
      phoneNumber: params.phone,
    });
    if (!user) throw new AppInputException('User not found.');
    const littleParent = await this.littleUserRepo.findOne({
      where: {
        userId: user.id,
        userRole: LITTLE_APP_USER_ROLE.PARENT,
      },
    });
    if (!littleParent) throw new AppInputException('Parent is not on little');
    // send otp
    const otpData = await this.authService.sendMailForgotPasswordOtp({
      emailAddress: user.emailAddress,
      phoneNumber: user.phoneNumber,
    });

    if (user.phoneNumber) {
      const message = [
        '💰 Little OTP Alert',
        '',
        'Hello,',
        '',
        `To reset your password, please use this OTP code: *${otpData.otp}* to proceed.`,
        '',
        `If this wasn't initiated by you please ignore.`,
        '',
        'Best regards, Little Team 💚',
      ];

      // send to whatsapp
      await this.chatService.sendWhatsAppMessage(
        user.phoneNumber,
        this.chatService.formatMessage(message),
      );
    }

    return otpData;
  }

  async openOnboardParent(
    params: OpenOnboardParentOnLittleDto,
  ): Promise<OpenOnboardParentOnLittleResponseDto> {
    const littleOrganization = await this.littleOrgRepo.findOne({
      where: {
        // organizationId: params.organizationId,
        id: params.littleOrganizationId,
      },
    });

    if (!littleOrganization) {
      throw new AppInputException('Organization not registered on little');
    }

    const userExists = await this.userService.findByEmailOrPhoneNumber({
      emailAddress: params.emailAddress,
      phoneNumber: params.phoneNumber,
    });

    let familyId = '';
    let userId = '';

    if (userExists) {
      userId = userExists.id;

      const family = await this.familyService.getFamilyByUserId(userExists.id);

      if (!family) {
        const fam = await this.familyService.create({
          userId: userExists.id,
          familyName: params.lastName,
          familyDescription: `${params.lastName} family`,
        });

        await this.familyService.addFamilyParent(fam.id, userExists.id);
        familyId = fam.id;
      } else {
        familyId = family.id;
      }

      if (params.nin) {
        await this.userRepository.update({
          nin: params.nin,
        }, {
          where: {
            id: userId,
          },
        });
      }

    } else {
      const user = await this.userService.createUser({
        emailAddress: params.emailAddress,
        phoneNumber: params.phoneNumber,
        firstName: params.firstName,
        lastName: params.lastName,
        password: this.DEFAULT_PASSWORD,
      });

      if (!user) {
        throw new AppInputException('Unable to create User!!!');
      }

      if (params.nin) {
        await this.userRepository.update({
          nin: params.nin,
        }, {
          where: {
            id: user.id,
          },
        });
      }

      const fam = await this.familyService.create({
        userId: user.id,
        familyName: params.lastName,
        familyDescription: `${params.lastName} family`,
      });

      await this.familyService.addFamilyParent(fam.id, user.id);
      familyId = fam.id;
      userId = user.id;
    }

    const littleUser = await this.registerUser({
      familyId,
      userId,
      userRole: LITTLE_APP_USER_ROLE.PARENT,
      littleOrganizationId: littleOrganization.id,
    });

    const parentWallet =
      await this.littleWalletService.createLittleParentWallet({
        littleParentUserId: littleUser.id,
        accountName: `Little - ${params.firstName}`,
        nin: params.nin,
        bvn: params.bvn,
      });

    const parentOnboardedEvent = new ParentOnboardedEvent({
      firstName: params.firstName,
      lastName: params.lastName,
      phoneNumber: params.phoneNumber,
      emailAddress: params.emailAddress,
      littleParentId: littleUser.id,
      userId,
    });
    await this.svixEventBusServcie.publish(parentOnboardedEvent);

    return {
      userId,
      familyId,
      littleUserId: littleUser.id,
      walletId: parentWallet.walletId,
      accountNumber: parentWallet.accountNumber,
    };
  }

  async openOnboardChildOnLittle(params: {
    littleOrganizationId: string;
    firstName: string;
    littleParentId: string;
    lastName?: string;
    gender: string;
    dob: string;
    bvn?: string;
    nin?: string;
  }): Promise<OpenOnboardChildOnLittleResponseDto> {
    const littleParentId = params.littleParentId;
    const littleParent = await this.littleUserRepo.findOne({
      where: {
        id: littleParentId,
      },
    });

    if (!littleParent) {
      throw new AppInputException('Invalid little parent ID');
    }

    const parentUser = await this.userService.findUserById(littleParent.userId);

    if (parentUser.nin) params.nin = parentUser.nin;

    if (!params.nin) throw new AppInputException('Parent NIN not avaliable. Please update parent profile.');

    const littleOrganization = await this.littleOrgRepo.findOne({
      where: {
        // organizationId: params.organizationId,
        id: params.littleOrganizationId,
      },
    });

    if (!littleOrganization) {
      throw new AppInputException('Organization not registered on little');
    }

    const school = await this.organizationService.findById(
      littleOrganization.organizationId,
    );

    const parentWallet = await this.littleWalletService.getLittleParentWallet(
      littleParentId, {
        createWallet: true,
        bvn: params.bvn,
        nin: params.nin,
      }
    );

    const parentInfo = {
      familyId: littleParent.familyId,
      littleParentId: littleParent.id,
      userId: littleParent.userId,
      parentWallet: {
        accountNumber: parentWallet.accountNumber,
        walletId: parentWallet.walletId,
        littleWalletId: parentWallet.littleWalletId,
      },
    };

    const resp = await this.onboardChildOnLittleWithParentInfo({
      littleOrganizationId: littleOrganization.id,
      parentInfo,
      registrationInfo: {
        firstName: params.firstName,
        lastName: params.lastName,
        bvn: params.bvn,
        nin: params.nin,
      },
      sex: params.gender,
      dob: params.dob,
    });

    const childUser = await this.userService.findUserById(resp.userId);
    const cWallet = await this.littleWalletService.getLittleUserdWallet(
      resp.littleUserId,
      LITTLE_APP_WALLET_TYPE.CHILD_SPEND_WALLET,
    );
    const childOnboaredEvent = new ChildOnboardedEvent({
      childInfo: {
        firstName: childUser.firstName ?? '',
        accountName: cWallet.accountName ?? '',
        accountNumber: cWallet.nubanAccountNumber ?? '',
        bankName: cWallet.nubanBankName ?? 'Sterling Bank',
      },
      parentInfo: {
        firstName: parentUser.firstName ?? '',
        emailAddress: parentUser.emailAddress,
        phoneNumber: parentUser.phoneNumber ?? '',
      },
      schoolName: school?.name ?? '',
    });

    await this.svixEventBusServcie.publish(childOnboaredEvent);

    return {
      littleUserId: resp.littleUserId,
      accountNumber: resp.childWallet.accountNumber,
      providerAccountNumber: cWallet.nubanAccountNumber ?? '',
      accountName: cWallet.accountName ?? '',
      bankName: cWallet.nubanBankName ?? '',
      walletId: resp.childWallet.walletId,
      littleWalletId: resp.childWallet.littleWalletId,
    };
  }

  private async onboardChildOnLittleWithParentInfoAndExistingWallet(params: {
    littleOrganizationId: string;
    parentInfo: {
      familyId: string;
      littleParentId: string;
      parentWallet: {
        accountNumber: string;
        walletId: string;
        littleWalletId: string;
      };
    };
    userId?: string;
    sex: string;
    dob: string;
    registrationInfo?: {
      emailAddress: string;
      firstName?: string;
      lastName?: string;
      phoneNumber?: string;
    };
    walletId: string;
  }): Promise<{
    littleUserId: string;
    childWallet: {
      accountNumber: string;
      walletId: string;
      littleWalletId: string;
    };
  }> {
    if (!params.userId && !params.registrationInfo) {
      throw new AppInputException(
        'At least, child user ID or registration info is required!!!',
      );
    }

    let littleUserId = '';
    let firstName = '';
    let lastName = '';

    if (params.userId) {
      const childUser = await this.userService.findById(params.userId);

      if (!childUser) {
        throw new AppInputException('Invalid Child User!!!');
      }

      const family = await this.familyRepo.findOne({
        where: {
          id: params.parentInfo.familyId,
        },
      });

      if (!family) {
        throw new AppInputException('Invalid family ID');
      }

      const littleUser = await this.registerUser({
        littleOrganizationId: params.littleOrganizationId,
        userId: childUser.id,
        familyId: family.id,
        userRole: LITTLE_APP_USER_ROLE.CHILD,
        sex: params.sex,
        dob: params.dob,
      });

      littleUserId = littleUser.id;
      firstName = childUser.firstName ?? '';
      lastName = childUser.lastName ?? '';
    } else if (params.registrationInfo) {
      const childUser = await this.userService.createUser({
        emailAddress: params.registrationInfo.emailAddress,
        phoneNumber: params.registrationInfo.phoneNumber,
        firstName: params.registrationInfo.firstName,
        lastName: params.registrationInfo.lastName,
        password: this.DEFAULT_PASSWORD,
      });

      if (!childUser) {
        throw new AppInputException('Could not create parent user!!!');
      }

      const littleUser = await this.registerUser({
        littleOrganizationId: params.littleOrganizationId,
        userId: childUser.id,
        familyId: params.parentInfo.familyId,
        userRole: LITTLE_APP_USER_ROLE.CHILD,
        sex: params.sex,
        dob: params.dob,
      });

      littleUserId = littleUser.id;
      firstName = childUser.firstName ?? '';
      lastName = childUser.lastName ?? '';
    }

    // create child Wallet
    const childWallet =
      await this.littleWalletService.createLittleSubWalletWithExistingWalletId({
        parentWalletId: params.parentInfo.parentWallet.walletId,
        littleChildId: littleUserId,
        littleOrganizationId: params.littleOrganizationId,
        accountName: `Little - ${firstName} ${lastName}`,
        type: LITTLE_APP_WALLET_TYPE.CHILD_SPEND_WALLET,
        walletId: params.walletId,
      });

    return {
      littleUserId,
      childWallet,
    };
  }

  private async onboardChildOnLittleWithParentInfo(params: {
    littleOrganizationId: string;
    parentInfo: {
      familyId: string;
      littleParentId: string;
      userId: string;
      parentWallet: {
        accountNumber: string;
        walletId: string;
        littleWalletId: string;
      };
    };
    userId?: string;
    sex: string;
    dob: string;
    registrationInfo?: {
      emailAddress?: string;
      firstName?: string;
      lastName?: string;
      phoneNumber?: string;
      bvn?: string;
      nin?: string;
    };
  }): Promise<{
    littleUserId: string;
    userId: string;
    childWallet: {
      accountNumber: string;
      walletId: string;
      littleWalletId: string;
    };
  }> {
    if (!params.userId && !params.registrationInfo) {
      throw new AppInputException(
        'At least, child user ID or registration info is required!!!',
      );
    }

    let littleUserId = '';
    let firstName = '';
    let lastName = '';
    let userId = '';

    if (params.userId) {
      const childUser = await this.userService.findById(params.userId);

      if (!childUser) {
        throw new AppInputException('Invalid Child User!!!');
      }

      const family = await this.familyRepo.findOne({
        where: {
          id: params.parentInfo.familyId,
        },
      });

      if (!family) {
        throw new AppInputException('Invalid family ID');
      }

      const littleUser = await this.registerUser({
        littleOrganizationId: params.littleOrganizationId,
        userId: childUser.id,
        familyId: family.id,
        userRole: LITTLE_APP_USER_ROLE.CHILD,
        sex: params.sex,
        dob: params.dob,
      });

      littleUserId = littleUser.id;
      firstName = childUser.firstName ?? '';
      lastName = childUser.lastName ?? '';
      userId = childUser.id;
    } else if (params.registrationInfo) {
      const childUser = await this.userService.createUser({
        emailAddress: params.registrationInfo.emailAddress,
        phoneNumber: params.registrationInfo.phoneNumber,
        firstName: params.registrationInfo.firstName,
        lastName: params.registrationInfo.lastName,
        password: this.DEFAULT_PASSWORD,
      });

      if (!childUser) {
        throw new AppInputException('Could not create parent user!!!');
      }

      const littleUser = await this.registerUser({
        littleOrganizationId: params.littleOrganizationId,
        userId: childUser.id,
        familyId: params.parentInfo.familyId,
        userRole: LITTLE_APP_USER_ROLE.CHILD,
        sex: params.sex,
        dob: params.dob,
      });

      littleUserId = littleUser.id;
      firstName = childUser.firstName ?? '';
      lastName = childUser.lastName ?? '';
      userId = childUser.id;
    }

    // create child Wallet
    const childWallet = await this.littleWalletService.createLittleSubWallet({
      parentWalletId: params.parentInfo.parentWallet.walletId,
      littleChildId: littleUserId,
      littleOrganizationId: params.littleOrganizationId,
      accountName: `Little - ${firstName} ${lastName}`,
      type: LITTLE_APP_WALLET_TYPE.CHILD_SPEND_WALLET,
      bvn: params.registrationInfo?.bvn,
      nin: params.registrationInfo?.nin,
    });

    // Emit event here
    const littleSchool = await this.littleOrgRepo.findByPk(
      params.littleOrganizationId,
    );
    const school = await this.organizationService.findById(
      littleSchool?.organizationId ?? '',
    );
    const parentUser = await this.userService.findUserById(
      params.parentInfo.userId,
    );
    const childUser = await this.userService.findUserById(userId);
    const cWallet = await this.littleWalletService.getLittleUserdWallet(
      littleUserId,
      LITTLE_APP_WALLET_TYPE.CHILD_SPEND_WALLET,
    );
    const childOnboaredEvent = new ChildOnboardedEvent({
      childInfo: {
        firstName: childUser.firstName ?? '',
        accountName: cWallet.accountName ?? '',
        accountNumber: cWallet.nubanAccountNumber ?? '',
        bankName: cWallet.nubanBankName ?? 'Sterling Bank',
      },
      parentInfo: {
        firstName: parentUser.firstName ?? '',
        emailAddress: parentUser.emailAddress,
        phoneNumber: parentUser.phoneNumber ?? '',
      },
      schoolName: school?.name ?? '',
    });

    await this.svixEventBusServcie.publish(childOnboaredEvent);

    return {
      littleUserId,
      userId,
      childWallet,
    };
  }
}
