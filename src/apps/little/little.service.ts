/* eslint-disable no-constant-binary-expression */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable, Logger } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import FamilyMemberModel from 'src/core/database/models/family-member.model';
import LittleAppUserModel from 'src/core/database/models/little-app-user.model';
import { FamilyRepository } from 'src/core/database/repositories/family/family.repo';
import { LittleNfcCardRepository } from 'src/core/database/repositories/little/little-app-card.repo';
import { LittleAppOrganizationRepository } from 'src/core/database/repositories/little/little-app-organization.repo';
import { LittleAppUserRepository } from 'src/core/database/repositories/little/little-app-user.repo';
import { AppInputException } from 'src/core/exceptions';
import { NfcCardsService } from 'src/domain/cards/nfc.service';
import { FamilyService } from 'src/domain/family/family.service';
import { OrganizationService } from 'src/domain/organization/organization.service';
import { UserService } from 'src/domain/user/user.service';
import {
  CreateLittleAppAttendanceDTO,
  CreateLittleAppAttendanceResponseDTO,
  CreatePosProfileDTO,
  CreatePosProfileResponse,
  FamilyInfo2Response,
  FamilyInfoResponse,
  LittleChildInfo2Dto,
  LittleChildInfoDto,
  LittleChildInfoSingleDto,
  LittleOrganizationDTO,
  LittleParentInfo2Dto,
  LittleParentInfoDto,
  LittleStaffInfoDto,
  LittleStudentClassroomDto,
  LittleStudentInformationDto,
  UpdateLittleOrganizationDto,
} from './dto/little.dto';
import { LITTLE_APP_USER_ROLE, LITTLE_APP_USER_STATUS, LITTLE_APP_WALLET_TYPE } from 'src/core/types/enums/little.app.enums';
import { LittleWalletService } from './wallet/wallet.service';
import { CardService } from './card/card.service';
// import { ChildWalletCreditedEvent } from 'src/core/events/little-app/ChildWalletCredited.event';
// import { ChildWalletDebitedEvent } from 'src/core/events/little-app/ChildWalletDebited.event';
import { SvixIntegrationEventBusService } from 'src/domain/notification/event/svix/svix-integration-event-bus.service';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { OnEvent } from '@nestjs/event-emitter';
import { ChatService } from 'src/domain/notification/chat/chat.service';
import { EmailService } from 'src/domain/notification/email/email.service';
import { ChildWalletDebitedEvent } from 'src/core/events/little-app/ChildWalletDebited.event';
import { ChildWalletCreditedEvent } from 'src/core/events/little-app/ChildWalletCredited.event';
import { PosTerminalService } from 'src/domain/pos-terminal/pos-terminal.service';
import {
  POS_OWNER_TYPE,
  POS_SETTLEMENT_FREQUENCY,
  POS_SETTLEMENT_TYPE,
} from 'src/core/types/enums/pos.enums';
import { LittleAppWalletRepository } from 'src/core/database/repositories/little/little-app-wallet.repo';
import LittleAppWalletModel from 'src/core/database/models/little-app-wallet.model';
import { PoolWalletBalanceSumStatusEvent } from 'src/core/events/PoolWalletBalanceSumStatus.event';
import { LittlePoolWalletBalanceEvent } from 'src/core/events/little-app/LittlePoolWalletBalance.event';
import { NfcCardsRepository } from 'src/core/database/repositories/nfc-cards.repo';
// import { Op } from 'sequelize';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { CheckinCheckoutService } from 'src/domain/checkin-checkout/checkin-checkout.service';
import { APP_LABELS } from 'src/core/types/apps';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { UserRepresentation } from 'src/core/types/models/user.representation';
import { IWallet } from 'src/core/types/models/wallet.representation';
import { LittleAppNotificationRepository } from 'src/core/database/repositories/little/little-app-notification.repo';
import { ChargeLittleCardPaymentDto, CreateChildCardPaymentDto, FetchLittleCardLimitDto } from './dto/card.dto';
import { TransactionLimitRepository } from 'src/core/database/repositories/transaction-limit.repo';
import { TransactionLimitInterval } from 'src/core/types/enums/transaction-limit.enum';
import { OpenChildCardTransactionLimitResponseDto, UpdateChildOrParentOnLittleDto } from './dto/onboard.dto';
import { Op } from 'sequelize';
import { AssignWalletToLittleUserDto } from './dto/wallet.dto';
import { LocationCheckType } from 'src/core/types/enums';
import { LittleFirebase } from './little-firebase.service';
import LittleAppPaymentLinksModel from 'src/core/database/models/little-app-payment-links.model';
import SchoolablePayPaymentLinkOrdersModel from 'src/core/database/models/schoolablepay-payment-links-orders.model';
import { LittleAppPaymentLinksRepository } from 'src/core/database/repositories/little/little-app-payment-links.repo';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { HttpFullQuery, HttpResourceQuery } from 'src/core/utils/paginator/query-dto';
import { ChargeLittlePaymentLinkOrderDto } from 'src/domain/admin/little/dto';
import { CreatePaymentLinkOrderDto } from '../schoolablepay/payment-links/dto';
import { SchoolablePayPaymentLinkService } from '../schoolablepay/payment-links/payment-links.service';
import { LittleAppSchoolBridgeRepository } from 'src/core/database/repositories/little/little-app-school-bridge.repo';
import { SchoolablePayStudentRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-students.repo';
import { SchoolablePaySchoolRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-schools.repo';
import { SchoolablePayClassroomStudentsRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-classroom-students.repo';
// import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
// import { NfcCardsRepository } from 'src/core/database/repositories/nfc-cards.repo';

@Injectable()
export class LittleService {
  private logger = new Logger('LittleService');
  constructor(
    @Inject(APP_REPOSITORIES.LITTLE_APP_ORGANIZATION)
    private readonly littleOrgRepo: LittleAppOrganizationRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_USER)
    private readonly littleUserRepo: LittleAppUserRepository,
    @Inject(APP_REPOSITORIES.FAMILY)
    private readonly familyRepo: FamilyRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_CARD)
    private readonly littleAppCardRepo: LittleNfcCardRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_WALLET)
    private readonly littleAppWalletRepo: LittleAppWalletRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(APP_REPOSITORIES.NFC_CARD)
    private readonly nfcCardRepository: NfcCardsRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
    private readonly userService: UserService,
    private readonly familyService: FamilyService,
    private readonly cardService: NfcCardsService,
    private readonly organizationService: OrganizationService,
    private readonly littleWalletService: LittleWalletService,
    private readonly walletService: WalletService,
    private readonly littleCardService: CardService,
    private readonly svixEventBusServcie: SvixIntegrationEventBusService,
    private readonly chatService: ChatService,
    private readonly emailService: EmailService,
    private readonly posService: PosTerminalService,
    private readonly checkInCheckoutService: CheckinCheckoutService,
    private readonly firebaseNotif: LittleFirebase,
    @Inject(APP_REPOSITORIES.LITTLE_APP_NOTIFICATION)
    private readonly littleNotificationRepository: LittleAppNotificationRepository,
    @Inject(APP_REPOSITORIES.TRANSACTION_LIMIT)
    private readonly transactionLimitRepo: TransactionLimitRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_PAYMENT_LINKS)
    private readonly littlePaymentLinkRepo: LittleAppPaymentLinksRepository,
    private readonly schoolablePaymentLinkService: SchoolablePayPaymentLinkService,
    @Inject(APP_REPOSITORIES.LITTLE_APP_SCHOOL_BRIDGE)
    private readonly littleSchoolBridgeRepo: LittleAppSchoolBridgeRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_STUDENTS)
    private readonly studentsRepo: SchoolablePayStudentRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SCHOOLS)
    private readonly schoolRepo: SchoolablePaySchoolRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_CLASSROOM_STUDENTS)
    private readonly classroomStudentRepo: SchoolablePayClassroomStudentsRepository,
  ) {}

  async getFamilyMembers(littleUserId: string): Promise<FamilyMemberModel[]> {
    const littleUser = await this.littleUserRepo.findOne({
      where: {
        id: littleUserId,
      },
    });

    if (!littleUser) {
      throw new AppInputException('Invalid little user');
    }

    const familyId = littleUser.familyId;
    const family = await this.familyService.getFamilyMembers(familyId);

    if (!family) {
      throw new AppInputException('Invalid family ID');
    }

    return family;
  }

  async getLittleUsersByUserId(userId: string): Promise<LittleAppUserModel[]> {
    const littleUsers = await this.littleUserRepo.findAll({
      where: {
        userId: userId,
      },
    });

    return littleUsers;
  }

  async getLittleFamilyInfo(familyId: string): Promise<FamilyInfoResponse> {
    const littleUsers = await this.littleUserRepo.findAll({
      where: {
        familyId,
      },
    });

    if (!littleUsers.length) {
      throw new AppInputException('Family is not part of little');
    }

    // const familyMembers = await this.familyService.getFamilyMembers(familyId);
    const family = await this.familyService.getById(familyId);
    const littleChildren: LittleChildInfoDto[] = [];
    const littleParents: LittleParentInfoDto[] = [];

    for (const littleUser of littleUsers) {
      if (littleUser.userRole === LITTLE_APP_USER_ROLE.CHILD) {
        const littleOrg = await this.littleOrgRepo.findByPk(
          littleUser.littleOrganizationId,
        );

        if (!littleOrg) continue;

        const org = await this.organizationService.findById(
          littleOrg.organizationId,
        );

        if (!org) continue;

        littleChildren.push({
          schoolId: org.id,
          schoolName: org.name,
          wallets: await this.littleWalletService.getLittleUserWallets(
            littleUser.id,
          ),
          card: await this.littleCardService.getUserCardWithoutWallet(
            littleUser.id,
          ),
        });
      } else {
        const user = await this.userService.findById(littleUser.userId);

        if (!user) continue;

        littleParents.push({
          userId: littleUser.userId,
          littleUserId: littleUser.id,
          fullName:
            user.firstName ?? '' + user.middleName ?? '' + user.lastName ?? '',
          parentWallet: await this.littleWalletService.getLittleParentWallet(
            littleUser.id,
          ),
        });
      }
    }

    return {
      familyName: family.familyName,
      parents: littleParents,
      children: littleChildren,
    };
  }

  async getLittleFamilyInfo3(familyId: string): Promise<FamilyInfoResponse> {
    const familyMembers = await this.familyService.getFamilyMembers(familyId);

    const family = await this.familyService.getById(familyId);
    const littleChildren: LittleChildInfoDto[] = [];
    const littleParents: LittleParentInfoDto[] = [];

    for (const familyMember of familyMembers) {
      const userCards = await this.cardService.getUserCards(
        familyMember.userId,
      );
      const isChild = userCards.length > 0;

      if (isChild) {
        if (
          !userCards[0] ||
          !userCards[0].organizationId ||
          !userCards[0].walletId
        )
          continue;

        const org = await this.organizationService.findById(
          userCards[0].organizationId,
        );

        if (!org) continue;

        littleChildren.push({
          schoolId: org.id,
          schoolName: org.name,
          wallets: await this.littleWalletService.getLittleUserWallets2(
            familyMember.userId,
          ),
          card: {
            id: userCards[0].id,
            cardPan: userCards[0].pan,
            serialNumber: userCards[0].serialNumber,
            cardWalletId: userCards[0].walletId,
          },
        });
      } else {
        const user = await this.userService.findById(familyMember.userId);

        if (!user) continue;

        littleParents.push({
          userId: familyMember.userId,
          littleUserId: '',
          fullName:
            user.firstName ?? '' + user.middleName ?? '' + user.lastName ?? '',
          parentWallet: (
            await this.littleWalletService.getLittleUserWallets2(
              familyMember.userId,
            )
          )[0],
        });
      }
    }

    return {
      familyName: family.familyName,
      parents: littleParents,
      children: littleChildren,
    };
  }

  async getLittleFamilyInfo4(familyId: string): Promise<FamilyInfoResponse> {
    // trying to fall back to isreal implementation
    // const getFamilyMembers = await this.getLittleFamilyInfo3(familyId);
    // if (
    //   getFamilyMembers.children.length > 0 &&
    //   getFamilyMembers.parents.length > 0
    // )
    //   return getFamilyMembers;
    console.log('here..');

    const family = await this.familyService.getById(familyId);
    const littleChildren: LittleChildInfoDto[] = [];
    const littleParents: LittleParentInfoDto[] = [];

    const littleUsers = await this.littleUserRepo.findAll({
      where: {
        familyId: family.id,
      },
    });

    for (const littleUser of littleUsers) {
      const userCards = await this.cardService.getUserCards(littleUser.userId);
      if (littleUser.userRole === LITTLE_APP_USER_ROLE.CHILD) {
        if (
          !userCards[0] ||
          !userCards[0].organizationId ||
          !userCards[0].walletId
        )
          continue;

        const wallets = await this.littleWalletService.getLittleUserWallets2(
          littleUser.userId,
        );

        const org: any = await this.organizationService.findById(
          wallets[0].organizationId,
        );

        // if (!org) continue;

        littleChildren.push({
          schoolId: org ? org.id : userCards[0].organizationId,
          schoolName: org ? org.name : '',
          wallets,
          card: {
            id: userCards[0].id,
            cardPan: userCards[0].pan,
            serialNumber: userCards[0].serialNumber,
            cardWalletId: userCards[0].walletId,
          },
        });
      } else {
        const user = await this.userService.findById(littleUser.userId);

        if (!user) continue;

        littleParents.push({
          userId: littleUser.userId,
          littleUserId: littleUser.id,
          fullName:
            user.firstName ?? '' + user.middleName ?? '' + user.lastName ?? '',
          parentWallet: (
            await this.littleWalletService.getLittleUserWallets2(
              littleUser.userId,
            )
          )[0],
        });
      }
    }

    return {
      familyName: family.familyName,
      parents: littleParents,
      children: littleChildren,
    };
  }

  async getLittleChildCards(
    ownerId: string,
  ): Promise<LittleChildInfoSingleDto[]> {
    const littleUser = await this.littleUserRepo.findOne({
      where: {
        userId: ownerId,
      },
    });
    if (!littleUser) throw new AppInputException('Not a little user.');
    const user = await this.userService.findUserById(ownerId);
    const userCards = await this.nfcCardRepository.findAll({
      where: {
        userId: ownerId,
      },
    });
    const littleCards: LittleChildInfoSingleDto[] = [];
    for (const userCard of userCards) {
      if (!userCard.organizationId || !userCard.walletId) continue;

      const wallets = await this.littleWalletService.getLittleUserWallets2(
        littleUser.userId,
      );

      littleCards.push({
        ownerId,
        status: littleUser.status,
        wallets,
        card: {
          id: userCard.id,
          cardPan: userCard.pan,
          cardHolderName: `${user.firstName} ${user.lastName}`,
          serialNumber: userCard.serialNumber,
          cardWalletId: userCard.walletId,
          status: userCard.status,
        },
      });
    }

    // check user wallet
    /*
    const littleUserWallet = await this.littleAppWalletRepo.findAll({
      where: {
        littleUserId: littleUser.id,
      },
    });
    for (const littleWallet of littleUserWallet) {
      const userCards = await this.nfcCardRepository.findAll({
        where: {
          [Op.or]: {
            walletId: littleWallet.walletId,
            userId: ownerId,
          },
        },
      });
      if (userCards.length > 0) {
        for (const userCard of userCards) {
          if (!userCard.organizationId || !userCard.walletId) continue;

          const wallets = await this.littleWalletService.getLittleUserWallets2(
            littleUser.userId,
          );

          for (const wallet of wallets) {
            const org: any = await this.organizationService.findById(
              wallet.organizationId,
            );
            littleCards.push({
              schoolId: org ? org.id : userCard.organizationId,
              schoolName: org ? org.name : '',
              wallet,
              card: {
                id: userCard.id,
                cardPan: userCard.pan,
                serialNumber: userCard.serialNumber,
                cardWalletId: userCard.walletId,
              },
            });
          }
        }
      }
    }
    */
    // console.log(littleUserWallet);

    return littleCards;
  }

  async getLittleParentsInfoByPhoneNumber(
    phoneNumber: string,
  ): Promise<FamilyInfo2Response> {
    const parentUser = await this.userService.findByPhoneNumber(phoneNumber);

    if (!parentUser) {
      throw new AppInputException('Invalid parent phone number');
    }

    const littleParentUser = await this.littleUserRepo.findOne({
      where: {
        userId: parentUser.id,
      },
    });

    if (!littleParentUser) {
      throw new AppInputException('Invalid little parent user');
    }

    const littleUsers = await this.littleUserRepo.findAll({
      where: {
        familyId: littleParentUser.familyId,
      },
    });

    const family = await this.familyService.getById(littleParentUser.familyId);
    const littleChildren: LittleChildInfo2Dto[] = [];
    const littleParents: LittleParentInfo2Dto[] = [];

    for (const littleUser of littleUsers) {
      const user = await this.userRepository.findByPk(littleUser.userId);

      if (!user) continue;

      const fullName = [
        user.firstName ?? '',
        // user.middleName ?? '',
        user.lastName ?? '',
      ]
        .filter((e) => e !== '')
        .join(' ')
        .trim();

      if (littleUser.userRole === LITTLE_APP_USER_ROLE.CHILD) {
        const childWallets =
          await this.littleWalletService.getLittleUserWallets3(user.id);

        littleChildren.push({
          fullName,
          littleUserId: littleUser.id,
          userId: littleUser.userId,
          littleOrganizationId: littleUser.littleOrganizationId,
          wallets: childWallets.map((w) => {
            return {
              walletId: w.walletId,
              littleWalletId: w.littleWalletId,
              accountNumber: w.accountNumber,
              nubanAccount: w.nubanAccountNumber ?? '',
              bankName: w.nubanBankName ?? '',
              balance: w.balance,
              organizationId: w.organizationId,
              cardRequested: w.cardRequested,
            };
          }),
        });
      } else {
        const parentWallets =
          await this.littleWalletService.getLittleUserWallets2(littleUser.userId);

        littleParents.push({
          userId: littleUser.userId,
          littleUserId: littleUser.id,
          fullName,
          wallets: parentWallets.map((w) => {
            return {
              walletId: w.walletId,
              littleWalletId: w.littleWalletId,
              accountNumber: w.accountNumber,
              nubanAccount: w.nubanAccountNumber ?? '',
              bankName: w.nubanBankName ?? '',
              balance: w.balance,
              organizationId: w.organizationId,
              cardRequested: w.cardRequested,
            };
          }),
        });
      }
    }

    return {
      familyName: family.familyName,
      familyId: family.id,
      parents: littleParents,
      children: littleChildren,
    };
  }

  async getLittleFamilyMembers(familyId: string): Promise<{
    parents: {
      littleUserId: string;
      userId: string;
    }[];
    children: {
      littleUserId: string;
      userId: string;
    }[];
  }> {
    const littleUsers = await this.littleUserRepo.findAll({
      where: {
        familyId,
      },
    });

    if (!littleUsers.length) {
      throw new AppInputException('Family is not part of little');
    }

    const littleChildren: {
      littleUserId: string;
      userId: string;
    }[] = [];
    const littleParents: {
      littleUserId: string;
      userId: string;
    }[] = [];

    for (const littleUser of littleUsers) {
      if (littleUser.userRole === LITTLE_APP_USER_ROLE.CHILD) {
        littleChildren.push({
          littleUserId: littleUser.id,
          userId: littleUser.userId,
        });
      } else {
        littleParents.push({
          userId: littleUser.userId,
          littleUserId: littleUser.id,
        });
      }
    }

    return {
      parents: littleParents,
      children: littleChildren,
    };
  }

  async getLittleOrganizationById(
    organizationId: string,
  ): Promise<LittleOrganizationDTO> {
    console.log('Fetching organization....', organizationId);
    const littleOrg = await this.littleOrgRepo.findOne({
      where: {
        organizationId,
      },
    });

    if (!littleOrg) {
      throw new AppInputException('Organization not registered on little!!!');
    }

    const org = await this.organizationService.findById(
      littleOrg.organizationId,
    );

    if (!org) {
      throw new AppInputException('Could not find organization data!!!');
    }

    if (!littleOrg.slug) {
      const slugStr = org.name
        .toLocaleLowerCase()
        .trim()
        .replace(/\s+/g, '')
        .replace(/(\r\n|\n|\r)/gm, '')
        .replace(/[\s~`!@#$%^&*(){}\\[\];:"'<,.>?\\/\\|+=]/g, '');
      const slugNum = Math.floor(Math.random() * 10000);
      littleOrg.slug = `${slugNum}-${slugStr}`;
      await littleOrg.save();
    }

    return {
      id: littleOrg.id,
      organizationId: org.id,
      estimatePopulation: littleOrg.estimatedPopulation ?? '',
      name: org.name,
      slug: littleOrg.slug,
      address: org.address,
    };
  }

  async getLittleOrganizationBySlug(
    slug: string,
  ): Promise<LittleOrganizationDTO> {
    const littleOrg = await this.littleOrgRepo.findOne({
      where: {
        slug,
      },
    });

    if (!littleOrg) {
      throw new AppInputException('Organization not registered on little!!!');
    }

    const org = await this.organizationService.findById(
      littleOrg.organizationId,
    );

    if (!org) {
      throw new AppInputException('Could not find organization data!!!');
    }

    return {
      id: littleOrg.id,
      organizationId: org.id,
      estimatePopulation: littleOrg.estimatedPopulation ?? '',
      name: org.name,
      address: org.address,
      slug: littleOrg.slug,
    };
  }

  async updateLittleOrganization(
    params: UpdateLittleOrganizationDto,
  ): Promise<void> {
    const littleOrg = await this.littleOrgRepo.findOne({
      where: {
        organizationId: params.organizationId,
      },
    });

    if (!littleOrg) {
      throw new AppInputException('Organization not registered on little!!!');
    }

    if (params.schoolInfo) {
      await this.organizationService.updateOrganization(
        params.schoolInfo,
        params.organizationId,
        params.ownerId,
      );
    }

    if (params.little) {
      if (params.little.schoolType) {
        littleOrg.typeOfSchool = params.little.schoolType;
      }

      if (params.little.estimatedPopulation) {
        littleOrg.estimatedPopulation = params.little.estimatedPopulation;
      }

      await littleOrg.save();
    }
  }

  async createPosProfile(
    params: CreatePosProfileDTO,
  ): Promise<CreatePosProfileResponse> {
    const littleOrg = await this.littleOrgRepo.findOne({
      where: {
        organizationId: params.organizationId,
      },
    });

    if (!littleOrg) {
      throw new AppInputException('Organization is not a member of Little');
    }

    const profiles = await this.posService.listPosProfiles(
      params.organizationId,
    );

    if (profiles[0]) {
      throw new AppInputException('Organization already have a pos profile');
    }

    const newProfile = await this.posService.createPosProfile({
      profileType: POS_OWNER_TYPE.ORGANIZATION,
      name: params.name,
      description: params.description,
      ownerId: params.organizationId,
      settlement: {
        account: params.settlementAccount,
        frequency: POS_SETTLEMENT_FREQUENCY.MANUAL,
        type: POS_SETTLEMENT_TYPE.MANUAL,
      },
    });

    return {
      profileId: newProfile,
      message: 'Profile created',
    };
  }

  @OnEvent('little.wallet.transaction')
  async emitTransactionEvent(params: {
    type: 'debit' | 'credit';
    txRef: string;
    organizationId: string;
    userId: string;
    walletId: string;
    amount: number;
    fromAccount: any;
    narration: string;
  }): Promise<void> {
    await this.handlePoolWallletTransactionEvent(params);

    const school = await this.organizationService.findById(
      params.organizationId,
    );
    const littleUser = await this.littleUserRepo.findOne({
      where: {
        // organizationId: params.organizationId,
        userId: params.userId,
      },
    });

    if (!littleUser) {
      console.log('<<<<<<<<<<<<<<<< NO LITTLE USER >>>>>>>>>>>>>>>');
      return;
    }

    if (littleUser.userRole === LITTLE_APP_USER_ROLE.PARENT) {
      console.log('<<<<<<<<<<<<<<<< USER IS PARENT >>>>>>>>>>>>>>>');
      return;
    }

    const familyParents = await this.familyService.getFamilyParents(
      littleUser.familyId,
    );

    const littleParents: {user: any, deviceToken?: string }[] = [];

    for (const record of familyParents) {
      if (record.userId) {
        const user = await this.userService.findById(record.userId);
        const littleUser = await this.littleUserRepo.findOne({
          where: {
            userId: record.userId,
          },
        })
        if (!user) continue;
        littleParents.push({user, deviceToken: littleUser?.deviceToken });
      }
    }

    const childUser = await this.userService.findById(params.userId);
    const childWallet = await this.walletService.getUserAccountByWalletId(
      params.walletId,
    );

    const childName = `${childUser?.firstName ?? ''} ${
      childUser?.lastName ?? ''
    }`;

    const date = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const formattedTime = formatter.format(date);
    const canSendMessage = params.amount > 10 ? true : false;
    if (params.type === 'debit') {
      if (canSendMessage) {
        // little nfc card used?
        const nfcCardDebit = params.narration.toLowerCase().includes('nfc')
          ? true
          : false;

        const cardPayment =
          params.narration.toLowerCase().includes('little') &&
          params.narration.toLowerCase().includes('card')
            ? true
            : false;

        if (!nfcCardDebit && !cardPayment) {
          const sendDebitMessageToParent = async (parentUser: any, deviceToken?: string) => {
            const childDebitedEvent = new ChildWalletDebitedEvent({
              transactionRef: params.txRef,
              date: new Date().toISOString(),
              amount: params.amount,
              schoolName: school?.name ?? '',
              childInfo: {
                firstName: childUser?.firstName ?? '',
                accountNumber:
                  childWallet.walletProviders[0]?.providerAccountNumber ?? '',
                balance: Number(childWallet.balance),
              },
              parentInfo: {
                firstName: parentUser?.firstName ?? '',
                phoneNumber: parentUser?.phoneNumber ?? '',
                emailAddress: parentUser?.emailAddress ?? '',
              },
            });
            await this.svixEventBusServcie.publish(childDebitedEvent);

            const logPayload: any = {
              littleUserId: parentUser.id,
              phoneNumber: parentUser.phoneNumber,
              metaApiResponse: {},
              message: '',
              type: params.type,
              amount: params.amount,
              narration: params.narration,
              walletId: params.walletId,
            };

            if (parentUser?.phoneNumber) {
              const message = [
                '💰 Little Debit Alert',
                '',
                'Hello,',
                ' ',
                `*${childName}* just withdrew *₦${new Intl.NumberFormat().format(
                  params.amount,
                )}* at ${school?.name ?? ''}.`,
                `Balance: ₦${new Intl.NumberFormat().format(
                  Number(childWallet.balance),
                )}`,
                `Memo: Cardless Withdrawal`,
                `Date: ${date.toDateString()}. ${formattedTime}`,
                '',
                'Best regards, Little Team 💚',
              ];
              const messageString = this.chatService.formatMessage(message);
              const metapiResponse = await this.chatService
                .sendWhatsAppMessage(
                  parentUser?.phoneNumber ?? '',
                  messageString,
                );
              logPayload.metaApiResponse = metapiResponse;
              logPayload.message = messageString;
              await this.littleNotificationRepository.create(logPayload);
            } else {
              this.logger.error(
                'Could not send whatsapp message to little child parent. Issue with phone number',
              );
            }
            this.firebaseNotif.debitNotif(new Intl.NumberFormat().format(params.amount), school?.name ?? '', childWallet.balance, childName, deviceToken )
            if (parentUser?.emailAddress) {
              this.emailService
                .sendTemplatedMail({
                  to: [parentUser?.emailAddress],
                  subject: 'Little Debit Notification',
                  templateName: 'little_debit',
                  templateParams: {
                    childName,
                    balance: Number(childWallet.balance),
                    amount: new Intl.NumberFormat().format(params.amount),
                    date: `${date.toDateString()}. ${formattedTime}`,
                    school: school?.name ?? '',
                  },
                })
                .then(() => {
                  console.log('Message sent to parent.');
                });
            }

          };

          if (littleParents.length > 0) {
            for (const littleParent of littleParents) {
              await sendDebitMessageToParent(littleParent.user, littleParent.deviceToken);
            }
          }
        }
      }
      await this.littleLowBalanceEvent({
        childName,
        childUser,
        childWallet,
        littleParents,
      });
    } else {
      const sendCreditMessageToParent = async (parentUser: any, token?: string) => {
        const childDebitedEvent = new ChildWalletCreditedEvent({
          transactionRef: params.txRef,
          date: new Date().toISOString(),
          amount: params.amount,
          schoolName: school?.name ?? '',
          childInfo: {
            firstName: childUser?.firstName ?? '',
            accountNumber:
              childWallet.walletProviders[0]?.providerAccountNumber ?? '',
            balance: Number(childWallet.balance),
          },
          parentInfo: {
            firstName: parentUser?.firstName ?? '',
            phoneNumber: parentUser?.phoneNumber ?? '',
            emailAddress: parentUser?.emailAddress ?? '',
          },
        });
        await this.svixEventBusServcie.publish(childDebitedEvent);

        const logPayload: any = {
          littleUserId: parentUser.id,
          phoneNumber: parentUser.phoneNumber,
          metaApiResponse: {},
          message: '',
          type: params.type,
          amount: params.amount,
          narration: params.narration,
          walletId: params.walletId,
        };

        if (parentUser?.phoneNumber) {
          const message = [
            '💰 Little Credit Alert',
            '',
            'Hello,',
            '',
            `*${childName}* just received *₦${new Intl.NumberFormat().format(
              params.amount,
            )}* from ${params.fromAccount?.name ?? ''}.`,
            `Date: ${date.toDateString()}. ${formattedTime}`,
            `Account Balance: ₦${new Intl.NumberFormat().format(
              Number(childWallet.balance),
            )}`,
            '',
            'Best regards,',
            'Little Team 💚',
          ];
          const messageString = this.chatService.formatMessage(message);
          logPayload.metaApiResponse = await this.chatService
            .sendWhatsAppMessage(
              parentUser?.phoneNumber ?? '',
             messageString,
            );
          logPayload.message = messageString;
          await this.littleNotificationRepository.create(logPayload);
        } else {
          this.logger.error(
            'Could not send whatsapp message to little child parent. Issue with phone number',
          );
        }
        this.firebaseNotif.creditNotif(new Intl.NumberFormat().format(params.amount), params.fromAccount?.name ?? '', childWallet.balance, childName, token)
        if (parentUser?.emailAddress) {
          this.emailService
            .sendTemplatedMail({
              to: [parentUser?.emailAddress],
              subject: 'Little Credit Notification',
              templateName: 'little_credit',
              templateParams: {
                childName,
                balance: Number(childWallet.balance),
                amount: new Intl.NumberFormat().format(params.amount),
                date: `${date.toDateString()}. ${formattedTime}`,
                from: params.fromAccount?.name ?? '',
              },
            })
            .then(() => {
              console.log('Credit email message sent to parent.');
            });
        }
      };

      if (littleParents.length > 0) {
        for (const littleParent of littleParents) {
          await sendCreditMessageToParent(littleParent.user, littleParent.deviceToken);
        }
      }
    }
  }

  @OnEvent('little.wallet.limit')
  async emitWalletLimitEvent(params: {
    action: string;
    walletId: string;
    accountName: string;
    amount: number;
  }) {
    const wallet = await this.walletService.getUserAccountByWalletId(
      params.walletId,
    );

    if (!wallet) {
      console.log('<<<<<<<<<<<<<<<< NO LITTLE WALLET >>>>>>>>>>>>>>>');
      return;
    }

    const littleUser = await this.littleUserRepo.findOne({
      where: {
        userId: wallet.ownerId,
      },
    });

    if (!littleUser) {
      console.log('<<<<<<<<<<<<<<<< NO LITTLE USER >>>>>>>>>>>>>>>');
      return;
    }

    const littleParentUser = await this.littleUserRepo.findOne({
      where: {
        familyId: littleUser.familyId,
        userRole: LITTLE_APP_USER_ROLE.PARENT,
      },
    });

    if (!littleParentUser) {
      console.log('<<<<<<<<<<<<<<<< NO LITTLE PARENT USER >>>>>>>>>>>>>>>');
      return;
    }

    const parentUser = await this.userService.findById(
      littleParentUser?.userId ?? '',
    );

    if (parentUser?.phoneNumber) {
      const message = [
        '💰 Limit change notification',
        '',
        'Dear Parent,',
        ' ',
        `Your child’s Limit has been set to ₦${new Intl.NumberFormat().format(
          Number(params.amount),
        )} as requested.`,
        `If you didn’t authorize this, Please let us know Immediately`,
        '',
        'Best regards, Little Team 💚',
      ];
      await this.chatService.sendWhatsAppMessage(
        parentUser?.phoneNumber ?? '',
        this.chatService.formatMessage(message),
      );
    } else {
      this.logger.error(
        'Could not send whatsapp message to little child parent. Issue with phone number',
      );
    }
    this.firebaseNotif.limitChangeNotif(new Intl.NumberFormat().format(params.amount), littleParentUser.deviceToken)
    if (parentUser?.emailAddress) {
      await this.emailService.sendTemplatedMail({
        to: [parentUser?.emailAddress],
        subject: 'Limit Change Notification',
        templateName: 'little_limit_change',
        templateParams: {
          amount: new Intl.NumberFormat().format(params.amount),
        },
      });
    }
  }

  @OnEvent('little.card.charge')
  async emitCardChargeEvent(params: {
    userId: string;
    walletId: string;
    terminalName: string;
    organizationId: string;
    amount: number;
  }) {
    const littleUser = await this.littleUserRepo.findOne({
      where: {
        userId: params.userId,
      },
    });

    if (!littleUser) {
      console.log('<<<<<<<<<<<<<<<< NOT A LITTLE USER >>>>>>>>>>>>>>>');
      return;
    }

    const wallet = await this.walletService.getUserAccountByWalletId(
      params.walletId,
    );

    if (!wallet) {
      console.log('<<<<<<<<<<<<<<<< NO LITTLE WALLET >>>>>>>>>>>>>>>');
      return;
    }

    const littleParentUser = await this.littleUserRepo.findOne({
      where: {
        familyId: littleUser.familyId,
        userRole: LITTLE_APP_USER_ROLE.PARENT,
      },
    });

    if (!littleParentUser) {
      console.log('<<<<<<<<<<<<<<<< NO LITTLE PARENT USER >>>>>>>>>>>>>>>');
      return;
    }

    const childUser = await this.userService.findById(params.userId);
    const parentUser = await this.userService.findById(
      littleParentUser?.userId ?? '',
    );

    const childName = `${childUser?.firstName ?? ''} ${
      childUser?.lastName ?? ''
    }`;
    const date = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const formattedTime = formatter.format(date);

    if (parentUser?.phoneNumber) {
      const message = [
        '💰 Little Debit Alert',
        '',
        'Hello,',
        ' ',
        `*${childName}* just withdrew *₦${new Intl.NumberFormat().format(
          params.amount,
        )}* at ${params.terminalName ?? ''}.`,
        `Balance: ₦${new Intl.NumberFormat().format(Number(wallet.balance))}`,
        `Memo: Card Withdrawal`,
        `Date: ${date.toDateString()}. ${formattedTime}`,
        '',
        'Best regards, Little Team 💚',
      ];

      await this.chatService.sendWhatsAppMessage(
        parentUser?.phoneNumber ?? '',
        this.chatService.formatMessage(message),
      );
    } else {
      this.logger.error(
        'Could not send whatsapp message to little child parent. Issue with phone number',
      );
    }
    this.firebaseNotif.terminalDebitNotif(
      new Intl.NumberFormat().format(params.amount),
      params.terminalName ?? '',
      wallet.balance,
      childName,
      littleParentUser.deviceToken
    )

    if (parentUser?.emailAddress) {
      await this.emailService.sendTemplatedMail({
        to: [parentUser?.emailAddress],
        subject: 'Little Debit Notification',
        templateName: 'little_card_debit',
        templateParams: {
          childName,
          balance: Number(wallet.balance),
          amount: new Intl.NumberFormat().format(params.amount),
          date: `${date.toDateString()}. ${formattedTime}`,
          terminal: params.terminalName ?? '',
        },
      });
    }
  }

  @OnEvent('little.card.payment')
  async emitCardPaymentEvent(params: {
    littleUserId: string;
    walletId: string;
    action: string;
    txRef: string;
    amount: number;
  }) {
    const littleUser = await this.littleUserRepo.findOne({
      where: {
        id: params.littleUserId,
      },
    });

    if (!littleUser) {
      console.log('<<<<<<<<<<<<<<<< NOT A LITTLE USER >>>>>>>>>>>>>>>');
      return;
    }

    const wallet = await this.walletService.getUserAccountByWalletId(
      params.walletId,
    );

    if (!wallet) {
      console.log('<<<<<<<<<<<<<<<< NO LITTLE WALLET >>>>>>>>>>>>>>>');
      return;
    }

    const littleParentUser = await this.littleUserRepo.findOne({
      where: {
        familyId: littleUser.familyId,
        userRole: LITTLE_APP_USER_ROLE.PARENT,
      },
    });

    if (!littleParentUser) {
      console.log('<<<<<<<<<<<<<<<< NO LITTLE PARENT USER >>>>>>>>>>>>>>>');
      return;
    }

    const childUser = await this.userService.findById(littleUser.userId);
    const parentUser = await this.userService.findById(
      littleParentUser?.userId ?? '',
    );

    const childName = `${childUser?.firstName ?? ''} ${
      childUser?.lastName ?? ''
    }`;
    const date = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const formattedTime = formatter.format(date);
    const title =
      params.action.toLowerCase() == 'replacement'
        ? 'Card Replacement'
        : params.action;
    const inlineTextCaption =
      params.action.toLowerCase() == 'replacement'
        ? 'Card replacement'
        : params.action;

    const organization = await this.organizationService.findById(
      littleUser.organizationId ?? '',
    );

    if (parentUser?.phoneNumber) {
      const message = [
        `💰 Little Debit Alert`,
        '',
        'Hello,',
        ' ',
        `*${childName}* was charged *₦${new Intl.NumberFormat().format(
          params.amount,
        )}* at ${organization?.name}.`,
        `Balance: *₦${new Intl.NumberFormat().format(Number(wallet.balance))}*`,
        `Memo: ${inlineTextCaption} debit`,
        `Date: ${date.toDateString()}. ${formattedTime}`,
        '',
        'Best regards,',
        'Little Team 💚',
      ];

      await this.chatService.sendWhatsAppMessage(
        parentUser?.phoneNumber,
        this.chatService.formatMessage(message),
      );
    } else {
      this.logger.error(
        'Could not send whatsapp message to little child parent. Issue with phone number',
      );
    }

    this.firebaseNotif.cardChargeNotif( new Intl.NumberFormat().format(params.amount), organization?.name ?? "",new Intl.NumberFormat().format(Number(wallet.balance)), childName, littleParentUser.deviceToken)
    if (parentUser?.emailAddress) {
      await this.emailService.sendTemplatedMail({
        to: [parentUser?.emailAddress],
        subject: `Little Debit Alert`,
        templateName: 'little_card_charge',
        templateParams: {
          childName,
          balance: new Intl.NumberFormat().format(Number(wallet.balance)),
          orgName: organization?.name,
          title,
          inlineTextCaption,
          amount: new Intl.NumberFormat().format(params.amount),
          date: `${date.toDateString()}. ${formattedTime}`,
        },
      });
    }
  }

  @OnEvent('little.card.block')
  async emitCardBlockedEvent(params: { littleUserId: string }) {
    try {
      const { littleParents } = await this.getLittleParentAndUserById(params);

      const message = [
        '💰 Blocked card notification',
        '',
        'Dear Parent,',
        ' ',
        `Your child’s card has been blocked as requested.`,
        '',
        `Please let us know if you would like to request for a card replacement.`,
        '',
        `Best regards, Little Team 💚`,
      ];

      if (littleParents.length > 0) {
        for (const littleParent of littleParents) {
          if (littleParent.user.phoneNumber) {
            this.chatService
              .sendWhatsAppMessage(
                littleParent.user.phoneNumber,
                this.chatService.formatMessage(message),
              )
              .then(() => {
                console.log('Whatsapp message sent to parent.');
              });
          }

          this.firebaseNotif.cardBlockNotif(littleParent.deviceToken)
          if (littleParent.user.emailAddress) {
            this.emailService
              .sendTemplatedMail({
                to: [littleParent.user.emailAddress],
                subject: 'Little Card block notification',
                templateName: 'little_card_block',
                templateParams: {},
              })
              .then(() => {
                console.log('Email Message sent to parent.');
              });
          }
        }
      }
    } catch (e) {
      console.log(e);
    }
  }

  @OnEvent('little.card.unblock')
  async emitCardUnBlockedEvent(params: { littleUserId: string }) {
    try {
      const { littleParents } = await this.getLittleParentAndUserById(params);

      const message = [
        '💰 Unblock card notification',
        '',
        'Dear Parent,',
        ' ',
        `Your child’s card has been unblocked as requested.`,
        '',
        `If you didn’t authorize this, Please let us know Immediately.`,
        '',
        `Best regards, Little Team 💚`,
      ];

      if (littleParents.length > 0) {
        for (const littleParent of littleParents) {
          if (littleParent.user.phoneNumber) {
            this.chatService
              .sendWhatsAppMessage(
                littleParent.user.phoneNumber,
                this.chatService.formatMessage(message),
              )
              .then(() => {
                console.log('Whatsapp message sent to parent.');
              });
          }
          this.firebaseNotif.cardUnblockNotif(littleParent.deviceToken)
          if (littleParent.user.emailAddress) {
            this.emailService
              .sendTemplatedMail({
                to: [littleParent.user.emailAddress],
                subject: 'Little Card unblock notification',
                templateName: 'little_card_unblock',
                templateParams: {},
              })
              .then(() => {
                console.log('Email Message sent to parent.');
              });
          }
        }
      }
    } catch (e) {
      console.log(e);
    }
  }

  async handlePoolWallletTransactionEvent(params: {
    type: 'debit' | 'credit';
    txRef: string;
    organizationId: string;
    userId: string;
    walletId: string;
    amount: number;
    fromAccount: any;
  }): Promise<void> {
    const poolWallet = await this.walletService.getUserAccountByTag(
      'little_app_pool_wallet',
    );

    if (poolWallet) {
      if (params.type === 'credit') {
        await this.walletService.fundWalletLedgerRaw({
          amount: params.amount,
          ledgerAccountNumber: poolWallet.ledgerAccountNumber,
          memo: `Pool wallet funded. Ref[${params.txRef}]`,
        });
      } else {
        await this.walletService.walletLedgerWithdrawalRaw({
          amount: params.amount,
          ledgerAccountNumber: poolWallet.ledgerAccountNumber,
          memo: `Pool wallet withdrawal. Ref[${params.txRef}]`,
        });
      }
    }
  }

  async connectChildToFamily(params: {
    childUserId: string;
    familyId: string;
  }): Promise<void> {
    const littleUser = await this.littleUserRepo.findOne({
      where: {
        userId: params.childUserId,
      },
    });

    if (!littleUser) {
      throw new AppInputException('Invalid user ID');
    }

    if (littleUser.userRole !== LITTLE_APP_USER_ROLE.CHILD) {
      throw new AppInputException('User must be a child');
    }

    // const familyMembers = await this.familyService.getFamilyMembers(
    //   littleUser.familyId,
    // );

    // for (const fm of familyMembers) {
    //   if (fm.userId === params.childUserId) {
    //     try {
    //       await this.familyService.deleteOne(fm.id);
    //     } catch (e) {
    //       console.log(e);
    //     }

    //     break;
    //   }
    // }

    await this.familyService.addFamilyChild(
      params.familyId,
      params.childUserId,
      true,
    );

    littleUser.familyId = params.familyId;
    await littleUser.save();
  }

  async checkInCheckout(
    params: CreateLittleAppAttendanceDTO,
  ): Promise<CreateLittleAppAttendanceResponseDTO> {
    const school = await this.organizationService.findById(
      params.organizationId,
    );

    if (!school) {
      throw new AppInputException('Organization is not registered on little');
    }

    const littleUser = await this.littleUserRepo.findOne({
      where: {
        userId: params.userId,
      },
    });

    if (!littleUser) {
      throw new AppInputException('User is not a member of little app');
    }

    if (littleUser.userRole !== LITTLE_APP_USER_ROLE.CHILD) {
      throw new AppInputException('User must be a child on little');
    }

    const attendance = await this.checkInCheckoutService.createRecord({
      ...params,
      appId: APP_LABELS.LITTLE_APP,
    });

    this.checkinCheckoutNotification(littleUser, params).catch((err) => {
      this.logger.error(err);
    })

    return {
      attendanceId: attendance.id,
      type: attendance.type,
      time: new Date().toString(),
    };
  }

  async getLittleCardLimit(params: FetchLittleCardLimitDto) {
    const littleWallet = await this.littleAppWalletRepo.findOne({
      where: {
        [Op.or]: [
          {walletId: params.walletId},
          {id: params.walletId},
        ]
      },
    });

    if (!littleWallet) {
      throw new AppInputException('Little wallet not found');
    }

    const limit = await this.transactionLimitRepo.findOne({
      where: {
        targetId: littleWallet.walletId,
      },
    });
    if (!limit) {
      throw new AppInputException('Little card limit not found');
    }

    let interval: string = '';

    switch (limit.interval) {
      case TransactionLimitInterval.DAILY_TRANSACTION_LIMIT_INTERVAL:
        interval = 'Daily';
        break;
      case TransactionLimitInterval.MONTHLY_TRANSACTION_LIMIT_INTERVAL:
        interval = 'Monthly';
        break;
      case TransactionLimitInterval.WEEKLY_TRANSACTION_LIMIT_INTERVAL:
        interval = 'Weekly';
        break;
    }

    const littleUserCard = await this.nfcCardRepository.findOne({
      where: {
        walletId: littleWallet.walletId,
      },
    });

    const cardIssued = littleUserCard ? true : false;
    let dateIssued = '';

    if (littleUserCard) {
      const time = littleUserCard.dateAssigned ?? littleUserCard.updatedAt ?? littleUserCard.createdAt;
      const date = new Date();
      date.setTime(Number(time));
      dateIssued = date.toDateString();
    }

    const response: OpenChildCardTransactionLimitResponseDto = {
      cardIssued,
      dateIssued,
      spendingLimit: Number(limit.amount),
      interval,
    };

    return response;
  }

  async requestCardPayment(params: ChargeLittleCardPaymentDto) {

    const payload: CreateChildCardPaymentDto = { ...params, chargeWallet: false };

    if (params.bearsCharge.toUpperCase() != 'SCHOOL' && params.bearsCharge.toUpperCase() != 'CHILD') {
      throw new AppInputException('Invalid bears charge');
    }
 
    if (params.bearsCharge.toUpperCase() == 'CHILD') {
      payload.chargeWallet = true;
    }

    return await this.littleWalletService.createLittleCardPayment(payload);
  }

  @OnEvent('little.pool-wallet.sum')
  async littlePoolWalletSum(): Promise<void> {
    const stat = new PoolWalletBalanceSumStatusEvent({
      currentSum: 0,
      progress: `Initiating...`,
      date: new Date().toISOString(),
    });
    await this.svixEventBusServcie.publish(stat);

    const pageSize = 200;
    const pageNumber = 1;
    let poolBalance = 0;
    let offset = 0;
    let littleWallets: LittleAppWalletModel[] = [];
    const totalWallets = await this.littleAppWalletRepo.count();
    const totalPages = Math.ceil(totalWallets / pageSize);

    do {
      offset = (pageNumber - 1) * pageSize;
      littleWallets = await this.littleAppWalletRepo.findAll({
        where: {},
        offset,
        limit: pageSize,
      });

      for (const lw of littleWallets) {
        const wallet = await this.walletService.getUserAccountByWalletId(
          lw.walletId,
        );
        poolBalance += Number(wallet.balance);
      }

      if (offset % 100 === 0) {
        const stat = new PoolWalletBalanceSumStatusEvent({
          currentSum: poolBalance,
          progress: `Page ${pageNumber} of ${totalPages}`,
          date: new Date().toISOString(),
        });
        await this.svixEventBusServcie.publish(stat);
      }
    } while (littleWallets.length === pageSize);

    const evt = new LittlePoolWalletBalanceEvent({
      poolWalletBalance: poolBalance,
      walletCount: totalWallets,
      date: new Date().toISOString(),
    });
    await this.svixEventBusServcie.publish(evt);
  }

  async littleLowBalanceEvent(params: {
    childName: string;
    childUser: UserRepresentation | undefined;
    childWallet: IWallet;
    littleParents: {user: any, deviceToken?: string }[];
  }) {
    const childBalance = Number(params.childWallet.balance);

    const message = [
      "⚠️ Time to Top Up: Your Child's Little Wallet is Low",
      '',
      'Dear Parent,',
      ' ',
      `Kindly fund the child's account.`,
      '',
      `See your child's account details below:`,
      '',
      `Acc num: ${params.childWallet.walletProviders[0].providerAccountNumber}`,
      '',
      'Bank: Sterling Bank',
      '',
      `Acc name: ${params.childWallet.walletProviders[0].providerAccountName}`,
      '',
      `You can reply to this message if you need any assistance.`,
      '',
      'Wishing you and your child a great day!',
      '',
      'Lois from Little 💛💚',
    ];

    if (childBalance <= 400) {
      if (params.littleParents.length > 0) {
        for (const littleParent of params.littleParents) {
          if (littleParent.user.phoneNumber) {
            this.chatService
              .sendWhatsAppMessage(
                littleParent.user.phoneNumber,
                this.chatService.formatMessage(message),
              )
              .then(() => {
                console.log('Whatsapp message sent to parent.');
              });
          }

          this.firebaseNotif.lowBalanceNotif(littleParent.deviceToken)
          if (littleParent.user.emailAddress) {
            this.emailService
              .sendTemplatedMail({
                to: [littleParent.user.emailAddress],
                subject: "⚠️ Time to Top Up: Your Child's Little Wallet is Low",
                templateName: 'little_low_balance',
                templateParams: {
                  accountNumber:
                    params.childWallet.walletProviders[0].providerAccountNumber,
                  accountName:
                    params.childWallet.walletProviders[0].providerAccountName,
                },
              })
              .then(() => {
                console.log('Email Message sent to parent.');
              });
          }
        }
      }
    }
  }

  async assignWalletToLittleUser(params: AssignWalletToLittleUserDto) {
    const wallet = await this.walletRepo.findByPk(params.walletId);
    if (!wallet) throw new AppInputException('We cannot find wallet by that wallet id.');
    const littleWallet = await this.littleAppWalletRepo.findOne({
      where: {
        walletId: params.walletId,
      },
    });
    if (littleWallet) throw new AppInputException('This wallet is already assigned to a little user.');
    const littleUser = await this.littleUserRepo.findOne({
      where: {
        userId: wallet.ownerId,
      },
    });
    if (!littleUser) throw new AppInputException('We cannot find little user by the owner ID of the wallet.');
    const allowedTypes: any = Object.values(LITTLE_APP_WALLET_TYPE);
    if (!allowedTypes.includes(params.type)) throw new AppInputException(`Invalid wallet type. Allowed types: ${allowedTypes.join(', ')}`);
    if ((params.type === LITTLE_APP_WALLET_TYPE.CHILD_SPEND_WALLET || params.type === LITTLE_APP_WALLET_TYPE.CHILD_SAVINGS_WALLET) && littleUser.userRole!== LITTLE_APP_USER_ROLE.CHILD) throw new AppInputException('This wallet can only be assigned to a child.');
    if (params.type === LITTLE_APP_WALLET_TYPE.PARENT_WALLET && littleUser.userRole !== LITTLE_APP_USER_ROLE.PARENT) throw new AppInputException('This wallet can only be assigned to a parent.');
    
    if (params.type === LITTLE_APP_WALLET_TYPE.PARENT_WALLET) {
      return await this.littleAppWalletRepo.create({
        walletId: params.walletId,
        type: params.type,
        littleUserId: littleUser.id,
      });
    }
    if (params.type === LITTLE_APP_WALLET_TYPE.CHILD_SPEND_WALLET || params.type === LITTLE_APP_WALLET_TYPE.CHILD_SAVINGS_WALLET) {
      const parent = await this.littleUserRepo.findOne({
        where: {
          familyId: littleUser.familyId,
          userRole: LITTLE_APP_USER_ROLE.PARENT,
          littleOrganizationId: littleUser.littleOrganizationId,
        },
      });
      if (!parent) throw new AppInputException('We cannot find parent for this child.');
      const parentWallet = await this.walletRepo.findOne({
        where: {
          ownerId: parent.userId,
        },
      });
      if (!parentWallet) throw new AppInputException('We cannot find parent wallet.');
      return await this.littleAppWalletRepo.create({
        walletId: params.walletId,
        type: params.type,
        littleUserId: parent.id,
        parentWalletId: parentWallet.id,
      });
    }
  }

  async getLittleStaffInfoByPhoneNumber(
    phoneNumber: string,
  ): Promise<LittleStaffInfoDto> {
    const staffUser = await this.userService.findByPhoneNumber(phoneNumber);

    if (!staffUser) {
      throw new AppInputException('Invalid staff phone number');
    }

    const littleStaffUser = await this.littleUserRepo.findOne({
      where: {
        userId: staffUser.id,
        userRole: LITTLE_APP_USER_ROLE.STAFF,
      },
    });

    if (!littleStaffUser) {
      throw new AppInputException('Invalid little staff user');
    }

    const fullName = [
      staffUser.firstName ?? '',
      staffUser.lastName ?? '',
    ]
      .filter((e) => e !== '')
      .join(' ')
      .trim();

    const staffWallets = await this.littleWalletService.getLittleStaffWallets(staffUser.id);

    return {
      fullName,
      littleUserId: littleStaffUser.id,
      userId: littleStaffUser.userId,
      littleOrganizationId: littleStaffUser.littleOrganizationId,
      wallets: staffWallets.map((w) => {
        return {
          walletId: w.walletId,
          littleWalletId: w.littleWalletId,
          accountNumber: w.accountNumber,
          nubanAccount: w.nubanAccountNumber ?? '',
          bankName: w.nubanBankName ?? '',
          balance: w.balance,
          organizationId: w.organizationId,
          cardRequested: w.cardRequested,
        };
      }),
    };
  }

  async listLittleOrgPaymentLinks(params: {
    queryInput: HttpFullQuery;
    littleOrgId: string;
  }): Promise<PaginatedResponseWithJoins<LittleAppPaymentLinksModel>> {
    const littleOrg = await this.littleOrgRepo.findOne({
      where: {
        [Op.or]: [
          {id: params.littleOrgId},
          {organizationId: params.littleOrgId},
        ],
      },
    });
    if (!littleOrg) throw new AppInputException('Little organization not found');
    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      $and: [
        {deletedAt: null},
        {littleOrganizationId: littleOrg.id},
      ],
    });

    params.queryInput = mergedInput;

    if (params.queryInput.filterWithJoin) {
      return await this.littlePaymentLinkRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.littlePaymentLinkRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async listLittlePaymentLinkProducts(params: {
    queryInput: HttpFullQuery;
    paymentLinkId: string;
    isMandatory?: string;
  }) {
    const schoolId = await this.getLittlePaymentLinkSchoolId(params.paymentLinkId);
    return await this.schoolablePaymentLinkService.getPaymentLinkProducts(params, schoolId);
  }

  async createLittlePaymentLinkOrder(params: CreatePaymentLinkOrderDto): Promise<SchoolablePayPaymentLinkOrdersModel> {
    const schoolId = await this.getLittlePaymentLinkSchoolId(params.paymentLinkId);
    return await this.schoolablePaymentLinkService.createPaymentLinkOrder(params, schoolId);
  }

  async payLittlePaymentLinkOrder(params: ChargeLittlePaymentLinkOrderDto): Promise<SchoolablePayPaymentLinkOrdersModel> {
    const littleWallet = await this.littleAppWalletRepo.findOne({
      where: {
        [Op.or]: [
          {id: params.littleWalletId},
          {walletId: params.littleWalletId},
        ],
      },
    });
    if (!littleWallet) throw new AppInputException('Little wallet not found');
    const littleUser = await this.littleUserRepo.findOne({
      where: {
        id: littleWallet.littleUserId,
      },
    });
    if (!littleUser) throw new AppInputException('Little user not found');
    const getSchool = await this.littleSchoolBridgeRepo.findOne({
      where: {
        littleOrganizationId: littleUser.littleOrganizationId,
      },
    });
    if (!getSchool) throw new AppInputException('Little organization not linked to any school');
    return await this.schoolablePaymentLinkService.chargePaymentLinkOrder({
      orderId: params.orderId,
      walletId: littleWallet.id,
    }, getSchool.schoolId);
  }

  async getStudentRecordByRegNumber(params: {studentRegNumber: string}): Promise<LittleStudentInformationDto> {
    const student = await this.studentsRepo.findOne({
      where: {
        registrationNumber: params.studentRegNumber,
      },
    });
    if (!student) throw new AppInputException('Student not found');
    const school = await this.schoolRepo.findByPk(student.schoolId);
    if (!school) throw new AppInputException('School not found');
    const classroomStudents = await this.classroomStudentRepo.findAll({
      where: {
        studentId: student.id,
      }
    });
    const classrooms: LittleStudentClassroomDto[] = [];
    if (classroomStudents.length > 0) {
      classroomStudents.forEach((classroomStudent) => {
        const classroomSnapshot: any = classroomStudent.classroomSnapshot;
        classrooms.push({
          id: classroomSnapshot.id,
          name: classroomSnapshot.classroomName,
          description: classroomSnapshot.discription,
        });
      });
    }
    return {
      studentId: student.id,
      schoolName: school.schoolName,
      schoolType: school.schoolType,
      firstName: student.firstName,
      lastName: student.surname,
      regNumber: params.studentRegNumber,
      classrooms,
    }
  }

  async updateLittleChildOrParentInfo(params: UpdateChildOrParentOnLittleDto) {
    const littleUser = await this.littleUserRepo.findOne({
      where: {
        id: params.littleUserId,
        userRole: {
          [Op.or]: [LITTLE_APP_USER_ROLE.CHILD, LITTLE_APP_USER_ROLE.PARENT],
        },
      },
    });
    if (!littleUser) throw new AppInputException('We cannot find the little child/parent user.');
    const user = await this.userRepository.findOne({
      where: {
        id: littleUser.userId,
      },
    });
    if (!user) throw new AppInputException('We cannot find this user.');
    user.firstName = params.firstName ?? user.firstName;
    user.lastName = params.lastName ?? user.lastName;
    user.dob = params.dob ?? user.dob;
    user.sex = params.gender ?? user.sex;
    user.nin = params.nin ?? user.nin;
    await user.save();
    if (params.familyId) {
      const family = await this.familyRepo.findByPk(params.familyId);
      if (!family) throw new AppInputException('We cannot find the family.');
      littleUser.familyId = family.id;
    }
    if (params.status) {
      const statusAllowed: any = Object.values(LITTLE_APP_USER_STATUS);
      if (!statusAllowed.includes(params.status)) throw new AppInputException(`Invalid status. Allowed statuses: ${statusAllowed.join(', ')}`);
      littleUser.status = params.status;
    }
    littleUser.sex = params.gender ?? littleUser.sex;
    littleUser.dob = params.dob ?? littleUser.dob;
    await littleUser.save();
    return littleUser;
  }

  private async getLittlePaymentLinkSchoolId(paymentLinkId: string): Promise<string> {
    // check if payment link is linked to any little organizatiob
    const isLinked = await this.littlePaymentLinkRepo.findOne({
      where: {
        paymentLinkId,
      },
    });
    if (!isLinked) throw new AppInputException('Payment link not linked to any Little organization');
    const getSchool = await this.littleSchoolBridgeRepo.findOne({
      where: {
        littleOrganizationId: isLinked.littleOrganizationId,
      },
    });
    if (!getSchool) throw new AppInputException('Little organization not linked to any school');
    return getSchool.schoolId;
  }

  private async getLittleParentAndUserById(params: { littleUserId: string }) {
    const littleUser = await this.littleUserRepo.findOne({
      where: {
        id: params.littleUserId,
      },
    });
    if (!littleUser) throw new AppInputException('We cannot find little user.');
    const familyParents = await this.familyService.getFamilyParents(
      littleUser.familyId,
    );

    const littleParents: {deviceToken?: string, user: any}[] = [];

    for (const record of familyParents) {
      if (record.userId) {
        const user = await this.userService.findById(record.userId);
        const littleUser = await this.littleUserRepo.findOne({
          where: {
            userId: record.userId,
          },
        });
        if (!user) continue;
        littleParents.push({ user, deviceToken: littleUser?.deviceToken });
      }
    }

    return { littleUser, littleParents };
  }

  private async checkinCheckoutNotification(littleUser: LittleAppUserModel,params: CreateLittleAppAttendanceDTO) {

    const familyParents = await this.familyService.getFamilyParents(
      littleUser.familyId,
    );

    const littleParents: {user: any, deviceToken?: string}[] = [];

    for (const record of familyParents) {
      if (record.userId) {
        const user = await this.userService.findById(record.userId);
        const littleUser = await this.littleUserRepo.findOne({
          where: {
            userId: record.userId,
          },
        });
        if (!user) continue;
        littleParents.push({ user, deviceToken: littleUser?.deviceToken });
      }
    }

    const childUser = await this.userService.findById(littleUser.userId);
    const organization = await this.organizationService.findById(littleUser.organizationId ?? '');

    const schoolName = organization?.name ?? '';
    const childName = `${childUser?.firstName ?? ''} ${
      childUser?.lastName ?? ''
    }`;
    const date = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const formattedTime = formatter.format(date);

    const sendNotification = async (message: any, templateName?: any) => {
      for (const littleParent of littleParents) {
        const parent = littleParent.user;
        if( templateName === 'little_check_in'){
          this.firebaseNotif.childCheckinNotif(schoolName, `${date.toDateString()}. ${formattedTime}`, childName, "")
        } else if (templateName === 'little_check_out'){
          this.firebaseNotif.childCheckoutNotif(schoolName, `${date.toDateString()}. ${formattedTime}`, childName, "")
        }
        if (parent.phoneNumber) {
          await this.chatService.sendWhatsAppMessage(
            parent.phoneNumber,
            this.chatService.formatMessage(message),
          );
        }
        if (parent.emailAddress && templateName) {
          await this.emailService.sendTemplatedMail({
            to: [parent.emailAddress],
            subject: 'Little Card Check-in/Check-out Notification',
            templateName,
            templateParams: {
              childName,
              schoolName,
              date: date.toDateString(),
              time: formattedTime,
            },
          });
        }
      }
    };

    const options: any = {message: [], templateName: ''};

    if (params.type === LocationCheckType.CHECK_IN) {
      this.firebaseNotif.childCheckinNotif(schoolName, `${date.toDateString()}. ${formattedTime}`, childName, "")
      options.message = [
        '💰 Little Card Check-in Alert',
        '',
        'Dear parent,',
        ' ',
        `*${childName}* just checked into ${schoolName}.`,
        `Date: ${date.toDateString()}. ${formattedTime}`,
        '',
        'Powered by Little💚',
        '',
        'https://schl.bl/littleapp'
      ];
      options.templateName = 'little_check_in';
    } else if (params.type === LocationCheckType.CHECK_OUT) {
      options.message = [
        '💰 Little Card Check-out Alert',
        '',
        'Dear parent,',
        ' ',
        `*${childName}* just checked out of ${schoolName}.`,
        `Date: ${date.toDateString()}. ${formattedTime}`,
        '',
        'Powered by Little💚',
        '',
        'https://schl.bl/littleapp'
      ];
      options.templateName = 'little_check_out';
    }

    sendNotification(options.message, options.templateName).then(() => {
      this.logger.log(`Notification sent to parent for ${params.type} of ${childName}`);
    }).catch((err) => {
      this.logger.error(err);
    });
  }
  // @Isreal Backup
  /*
  async emitTransactionEvent(params: {
    type: 'debit' | 'credit';
    txRef: string;
    organizationId: string;
    userId: string;
    walletId: string;
  }): Promise<void> {
    // if (params.type === 'debit') {
    //   const childDebitedEvent = new ChildWalletCreditedEvent({
    //     transactionRef: params.txRef,
    //     date: new Date().toISOString(),
    //     schoolName: 'Fake School',
    //     childInfo: {
    //       firstName: 'Fake Name again',
    //       accountNumber: '2394830454',
    //       balance: 40,
    //     },
    //     parentInfo: {
    //       firstName: 'Fake Parent Name',
    //       phoneNumber: '0904958495421',
    //       emailAddress: 'fakemail@domain.com',
    //     },
    //   });
    //   await this.svixEventBusServcie.publish(childDebitedEvent);
    // } else {
    //   const childDebitedEvent = new ChildWalletDebitedEvent({
    //     transactionRef: params.txRef,
    //     date: new Date().toISOString(),
    //     schoolName: 'School 1',
    //     childInfo: {
    //       firstName: 'Fake child name',
    //       accountNumber: '04958454',
    //       balance: 39,
    //     },
    //     parentInfo: {
    //       firstName: 'Fake Parent Name',
    //       phoneNumber: '0904958495421',
    //       emailAddress: 'fakemail@domain.com',
    //     },
    //   });
    //   await this.svixEventBusServcie.publish(childDebitedEvent);
    // }

    const school = await this.organizationService.findById(
      params.organizationId,
    );
    const littleUser = await this.littleUserRepo.findOne({
      where: {
        // organizationId: params.organizationId, // TODO: Remove this
        userId: params.userId,
      },
    });

    if (!littleUser) {
      console.log(
        `UNABLE TO EMIT EVENT: ${params.userId} is not a little user`,
      );
      return;
    }

    if (littleUser.userRole === LITTLE_APP_USER_ROLE.PARENT) {
      console.log(`UNABLE TO EMIT EVENT: ${params.userId} is a little parent`);
      return;
    }

    const littleParentUser = await this.littleUserRepo.findOne({
      where: {
        familyId: littleUser.familyId,
        userRole: LITTLE_APP_USER_ROLE.PARENT,
        littleOrganizationId: littleUser.littleOrganizationId,
      },
    });
    const childUser = await this.userService.findById(params.userId);
    const parentUser = await this.userService.findById(
      littleParentUser?.userId ?? '',
    );
    const childWallet = await this.walletService.getUserAccountByWalletId(
      params.walletId,
    );

    if (params.type === 'debit') {
      const childDebitedEvent = new ChildWalletDebitedEvent({
        transactionRef: params.txRef,
        date: new Date().toISOString(),
        amount: params.amount,
        schoolName: school?.name ?? '',
        childInfo: {
          firstName: childUser?.firstName ?? '',
          accountNumber:
            childWallet.walletProviders[0]?.providerAccountNumber ?? '',
          balance: Number(childWallet.balance),
        },
        parentInfo: {
          firstName: parentUser?.firstName ?? '',
          phoneNumber: parentUser?.phoneNumber ?? '',
          emailAddress: parentUser?.emailAddress ?? '',
        },
      });
      await this.svixEventBusServcie.publish(childDebitedEvent);
    } else {
      const childDebitedEvent = new ChildWalletCreditedEvent({
        transactionRef: params.txRef,
        date: new Date().toISOString(),
        amount: params.amount,
        schoolName: school?.name ?? '',
        childInfo: {
          firstName: childUser?.firstName ?? '',
          accountNumber:
            childWallet.walletProviders[0]?.providerAccountNumber ?? '',
          balance: Number(childWallet.balance),
        },
        parentInfo: {
          firstName: parentUser?.firstName ?? '',
          phoneNumber: parentUser?.phoneNumber ?? '',
          emailAddress: parentUser?.emailAddress ?? '',
        },
      });
      await this.svixEventBusServcie.publish(childDebitedEvent);
    }
  }
  */
}
