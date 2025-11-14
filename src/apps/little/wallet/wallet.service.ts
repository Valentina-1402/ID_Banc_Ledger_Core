/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-empty */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable, Logger } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import WalletTransactionModel from 'src/core/database/models/wallet-transaction.model';
import { LittleAppOrganizationRepository } from 'src/core/database/repositories/little/little-app-organization.repo';
import { LittleAppUserRepository } from 'src/core/database/repositories/little/little-app-user.repo';
import { LittleAppWalletRepository } from 'src/core/database/repositories/little/little-app-wallet.repo';
import { AppInputException } from 'src/core/exceptions';
import {
  LITTLE_APP_USER_ROLE,
  LITTLE_APP_USER_STATUS,
  LITTLE_APP_WALLET_TYPE,
} from 'src/core/types/enums/little.app.enums';
import {
  FilterQueryOrder,
  PaginatedResponseWithJoins,
  PaginationInput,
} from 'src/core/types/types';
import { WalletTransactionService } from 'src/domain/wallet/wallet-transaction/wallet-transaction.service';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { LittleWalletDto } from '../dto/wallet.dto';
import { IWallet } from 'src/core/types/models/wallet.representation';
import { PosTerminalService } from 'src/domain/pos-terminal/pos-terminal.service';
import {
  POS_OWNER_TYPE,
  POS_SETTLEMENT_FREQUENCY,
  POS_SETTLEMENT_TYPE,
} from 'src/core/types/enums/pos.enums';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { Op } from 'sequelize';
import { SvixIntegrationEventBusService } from 'src/domain/notification/event/svix/svix-integration-event-bus.service';
import { ChildAccountDetailEvent } from 'src/core/events/little-app/ChildAccountDetail.event';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import OrganizationModel from 'src/core/database/models/organization.model';
import { TransactionByWalletDto } from 'src/domain/wallet/dto/wallet.dto';
import { HttpFullQuery, HttpResourceQuery, PaginationQueryDto } from 'src/core/utils/paginator/query-dto';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { CreateChildCardPaymentDto, CreateStaffCardPaymentDto, UpdateLittleCardReplacementStatusDto, UpdateLittleNewCardDto } from '../dto/card.dto';
import { FamilyMemberRepository } from 'src/core/database/repositories/family/family-member.repo';
import { FamilyUserTypesRepository } from 'src/core/database/repositories/family/family-user-types.repo';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { APP_LABELS } from 'src/core/types/apps';
import {
  LittleAppAggregateWalletBalanceQueryDto,
  LittleAppAggregateWalletBalanceQueryResponseDto,
} from '../dto/little.dto';
import { NocoDB } from 'src/core/utils/nocodb';
import { FamilyRepository } from 'src/core/database/repositories/family/family.repo';
import { NfcCardsRepository } from 'src/core/database/repositories/nfc-cards.repo';
import { EmailService } from 'src/domain/notification/email/email.service';
import { ChatService } from 'src/domain/notification/chat/chat.service';
import LittleAppUserModel from 'src/core/database/models/little-app-user.model';
import LittleAppWalletModel from 'src/core/database/models/little-app-wallet.model';
import { LittleNewCardRequestsRepository } from 'src/core/database/repositories/little/little-app-new-card-request.repo';
import { LittleCardReplacementRequestsRepository } from 'src/core/database/repositories/little/little-app-card-replacement-request.repo';
import { LittleCardPaymentRepository } from 'src/core/database/repositories/little/little-app-card-payments.repo';
import { LittleFirebase } from '../little-firebase.service';

export enum LITTLE_CARD_PAYMENT_RESPONSIBILITY {
  SCHOOL = 'school',
  CHILD = 'child',
}

export enum LITTLE_CARD_PAYMENT_STATUS {
  PAID = 'paid',
  PENDING = 'pending',
  FAILED = 'failed',
}

export type LittleCardPaymentRequestType = {
  query: CreateChildCardPaymentDto;
  littleUser: LittleAppUserModel;
  littleWallet: LittleAppWalletModel;
  childWalletInfo: IWallet;
  amount: number;
  cardHolderAmount?: number;
};

export enum LITTLE_CARD_STUDENT_TYPE {
  BOARDER = 'boarder',
  DAY = 'day',
};

export enum LITTLE_CARD_ONBOARDING_STATUS {
  READY_TO_ONBOARD = 'ready_to_onboard',
  PENDING = 'pending',
  READY_TO_PRINT = 'ready_to_print',
  PRINTED = 'printed',
  DISPATCHED = 'dispatched',
  DELIVERED = 'delivered',
};

@Injectable()
export class LittleWalletService {
  private INTERNAL_CARD_ACCOUNT_NUMBER = '8441140029';
  private readonly logger = new Logger(LittleWalletService.name);
  constructor(
    @Inject(APP_REPOSITORIES.LITTLE_APP_WALLET)
    private readonly littleAppWalletRepo: LittleAppWalletRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_ORGANIZATION)
    private readonly littleOrgRepo: LittleAppOrganizationRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_USER)
    private readonly littleUserRepo: LittleAppUserRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepo: UserRepository,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly orgRepo: OrganizationRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    private readonly walletService: WalletService,
    private readonly walletTransactionService: WalletTransactionService,
    private readonly posService: PosTerminalService,
    private readonly svixEventBusServcie: SvixIntegrationEventBusService,
    private readonly firebaseNotif: LittleFirebase,
    private eventEmitter: EventEmitter2,
    @Inject(APP_REPOSITORIES.FAMILY_MEMBER)
    private readonly familyMemberRepo: FamilyMemberRepository,
    @Inject(APP_REPOSITORIES.FAMILY_USER_TYPES)
    private readonly familyUserTypeRepo: FamilyUserTypesRepository,
    @Inject(APP_REPOSITORIES.FAMILY)
    private readonly familyRepo: FamilyRepository,
    @Inject(APP_REPOSITORIES.NFC_CARD)
    private readonly nfcCardRepo: NfcCardsRepository,
    private readonly chatService: ChatService,
    private readonly emailService: EmailService,
    @Inject(APP_REPOSITORIES.LITTLE_APP_NEW_CARD_REQUESTS)
    private readonly littleAppNewCardRepo: LittleNewCardRequestsRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_CARD_REPLACEMENT_REQUESTS)
    private readonly littleAppCardReplacementRepo: LittleCardReplacementRequestsRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_CARD_PAYMENTS)
    private readonly littleAppCardPaymentRepo: LittleCardPaymentRepository,
  ) {}

  async createLittleParentWallet(params: {
    littleParentUserId: string;
    accountName: string;
    bvn?: string;
    nin?: string;
  }): Promise<{
    accountNumber: string;
    walletId: string;
    littleWalletId: string;
  }> {
    const littleParent = await this.littleUserRepo.findOne({
      where: {
        id: params.littleParentUserId,
      },
    });

    if (!littleParent) {
      throw new AppInputException('Invalid little parent user ID');
    }

    const littleParentWallet = await this.littleAppWalletRepo.findOne({
      where: {
        littleUserId: params.littleParentUserId,
      },
    });

    if (littleParentWallet) {
      // throw new AppInputException(
      //   'Parent wallet already exist for this little user',
      // );
      console.log({
        walletId: littleParentWallet.walletId,
      });

      const w = await this.walletService.getUserAccountByWalletId(
        littleParentWallet.walletId,
      );

      return {
        accountNumber: w.accountNumber,
        walletId: w.walletId,
        littleWalletId: littleParentWallet.id,
      };
    }

    const littleOrg = await this.littleOrgRepo.findOne({
      where: {
        id: littleParent.littleOrganizationId,
      },
    });

    if (!littleOrg) {
      throw new AppInputException('Invalid little organization!!!');
    }

    if (!params.bvn && !params.nin) throw new AppInputException('BVN or NIN is required');

    const wallet = await this.walletService.createNubanOrInternalWalletOnDev({
      ownerId: littleParent.userId,
      accountName: params.accountName,
      currency: 'NGN',
      organizationId: littleOrg.organizationId,
      appId: APP_LABELS.LITTLE_APP,
      walletConfig: {
        accountPrefix: '833',
      },
      bvn: params.bvn,
      nin: params.nin,
    });

    const littleWallet = await this.littleAppWalletRepo.create({
      littleUserId: littleParent.id,
      walletId: wallet.walletId,
      type: LITTLE_APP_WALLET_TYPE.PARENT_WALLET,
    });

    return {
      ...wallet,
      littleWalletId: littleWallet.id,
    };
  }

  async createLittleParentWalletWithExistingWalletId(params: {
    littleParentUserId: string;
    accountName: string;
    walletId: string;
  }): Promise<{
    accountNumber: string;
    walletId: string;
    littleWalletId: string;
  }> {
    const littleParent = await this.littleUserRepo.findOne({
      where: {
        id: params.littleParentUserId,
      },
    });

    if (!littleParent) {
      throw new AppInputException('Invalid little parent user ID');
    }

    const littleParentWallet = await this.littleAppWalletRepo.findOne({
      where: {
        littleUserId: params.littleParentUserId,
      },
    });

    if (littleParentWallet) {
      throw new AppInputException(
        'Parent wallet already exist for this little user',
      );
    }

    const littleOrg = await this.littleOrgRepo.findOne({
      where: {
        id: littleParent.littleOrganizationId,
      },
    });

    if (!littleOrg) {
      throw new AppInputException('Invalid little organization!!!');
    }

    const wallet = await this.walletService.getUserAccountByWalletId(
      params.walletId,
    );

    const littleWallet = await this.littleAppWalletRepo.create({
      littleUserId: littleParent.id,
      walletId: wallet.walletId,
      type: LITTLE_APP_WALLET_TYPE.PARENT_WALLET,
    });

    return {
      ...wallet,
      littleWalletId: littleWallet.id,
    };
  }

  async createLittleSubWallet(params: {
    parentWalletId: string;
    littleChildId: string;
    littleOrganizationId: string;
    accountName: string;
    type: LITTLE_APP_WALLET_TYPE;
    bvn?: string;
    nin?: string;
  }): Promise<{
    accountNumber: string;
    walletId: string;
    littleWalletId: string;
  }> {
    if (
      ![
        LITTLE_APP_WALLET_TYPE.CHILD_SAVINGS_WALLET,
        LITTLE_APP_WALLET_TYPE.CHILD_SPEND_WALLET,
      ].includes(params.type)
    ) {
      throw new AppInputException('Only subwallets allowed!!!');
    }

    const littleChild = await this.littleUserRepo.findOne({
      where: {
        id: params.littleChildId,
      },
    });

    if (!littleChild) {
      throw new AppInputException('Invalid little child user ID');
    }

    const littleOrg = await this.littleOrgRepo.findOne({
      where: {
        id: params.littleOrganizationId,
      },
    });

    if (!littleOrg) {
      throw new AppInputException('Invalid little organization ID');
    }

    const littleChildWallet = await this.littleAppWalletRepo.findOne({
      where: {
        littleUserId: params.littleChildId,
        parentWalletId: params.parentWalletId,
        type: params.type,
      },
    });

    if (littleChildWallet) {
      throw new AppInputException(
        'Child wallet already exist for this little user',
      );
    }

    if (!params.bvn && !params.nin) throw new AppInputException('BVN or NIN is required');

    const wallet = await this.walletService.createNubanOrInternalWalletOnDev({
      ownerId: littleChild.userId,
      accountName: params.accountName,
      currency: 'NGN',
      organizationId: littleOrg.organizationId,
      appId: APP_LABELS.LITTLE_APP,
      walletConfig: {
        accountPrefix: '833',
      },
      bvn: params.bvn,
      nin: params.nin,
    });

    const littleWallet = await this.littleAppWalletRepo.create({
      littleUserId: littleChild.id,
      walletId: wallet.walletId,
      type: params.type,
      parentWalletId: params.parentWalletId,
    });

    return {
      ...wallet,
      littleWalletId: littleWallet.id,
    };
  }

  async createLittleSubWalletWithExistingWalletId(params: {
    parentWalletId: string;
    littleChildId: string;
    littleOrganizationId: string;
    accountName: string;
    type: LITTLE_APP_WALLET_TYPE;
    walletId: string;
  }): Promise<{
    accountNumber: string;
    walletId: string;
    littleWalletId: string;
  }> {
    if (
      ![
        LITTLE_APP_WALLET_TYPE.CHILD_SAVINGS_WALLET,
        LITTLE_APP_WALLET_TYPE.CHILD_SPEND_WALLET,
      ].includes(params.type)
    ) {
      throw new AppInputException('Only subwallets allowed!!!');
    }

    const littleChild = await this.littleUserRepo.findOne({
      where: {
        id: params.littleChildId,
      },
    });

    if (!littleChild) {
      throw new AppInputException('Invalid little child user ID');
    }

    const littleOrg = await this.littleOrgRepo.findOne({
      where: {
        id: params.littleOrganizationId,
      },
    });

    if (!littleOrg) {
      throw new AppInputException('Invalid little organization ID');
    }

    const littleChildWallet = await this.littleAppWalletRepo.findOne({
      where: {
        littleUserId: params.littleChildId,
        parentWalletId: params.parentWalletId,
        type: params.type,
      },
    });

    if (littleChildWallet) {
      throw new AppInputException(
        'Child wallet already exist for this little user',
      );
    }

    const wallet = await this.walletService.getUserAccountByWalletId(
      params.walletId,
    );

    const littleWallet = await this.littleAppWalletRepo.create({
      littleUserId: littleChild.id,
      walletId: wallet.walletId,
      type: params.type,
      parentWalletId: params.parentWalletId,
    });

    return {
      ...wallet,
      littleWalletId: littleWallet.id,
    };
  }

  async createOrganizationSettlementWallet(params: {
    ownerId: string;
    accountName: string;
    organizationId: string;
    littleOrgId: string;
    bvn?: string;
    nin?: string;
  }): Promise<{
    accountNumber: string;
    walletId: string;
    littleWalletId: string;
  }> {

    if (!params.bvn &&!params.nin) throw new AppInputException('BVN or NIN is required');

    const wallet = await this.walletService.createNubanOrInternalWalletOnDev({
      ownerId: params.ownerId,
      accountName: params.accountName,
      currency: 'NGN',
      organizationId: params.organizationId,
      appId: APP_LABELS.LITTLE_APP,
      walletConfig: {
        accountPrefix: '833',
      },
      bvn: params.bvn,
      nin: params.nin,
    });

    const littleWallet = await this.littleAppWalletRepo.create({
      littleUserId: params.littleOrgId,
      walletId: wallet.walletId,
      type: LITTLE_APP_WALLET_TYPE.ORGANIZATION_SETTLEMENT_WALLET,
    });

    // TODO: create org POS prifle
    // await this.posService.createPosProfile({
    //   profileType: POS_OWNER_TYPE.ORGANIZATION,
    //   ownerId: params.organizationId,
    //   settlement: {
    //     frequency: POS_SETTLEMENT_FREQUENCY.MANUAL,
    //     type: POS_SETTLEMENT_TYPE.MANUAL,
    //     account: {
    //       walletId: wallet.walletId,
    //     },
    //   },
    // });

    return {
      accountNumber: wallet.accountNumber,
      walletId: wallet.walletId,
      littleWalletId: littleWallet.id,
    };
  }

  async createOrganizationSettlementWalletWithExistingWalletId(params: {
    ownerId: string;
    accountName: string;
    organizationId: string;
    littleOrgId: string;
    walletId: string;
  }): Promise<{
    accountNumber: string;
    walletId: string;
    littleWalletId: string;
  }> {
    const wallet = await this.walletService.getUserAccountByWalletId(
      params.walletId,
    );

    const littleWallet = await this.littleAppWalletRepo.create({
      littleUserId: params.littleOrgId,
      walletId: wallet.walletId,
      type: LITTLE_APP_WALLET_TYPE.ORGANIZATION_SETTLEMENT_WALLET,
    });

    // TODO: create org POS prifle
    await this.posService.createPosProfile({
      name: 'Pos Profile Name',
      profileType: POS_OWNER_TYPE.ORGANIZATION,
      ownerId: params.organizationId,
      settlement: {
        frequency: POS_SETTLEMENT_FREQUENCY.END_OF_DAY,
        type: POS_SETTLEMENT_TYPE.AUTOMATIC,
        account: {
          walletId: wallet.walletId,
        },
      },
    });

    return {
      accountNumber: wallet.accountNumber,
      walletId: wallet.walletId,
      littleWalletId: littleWallet.id,
    };
  }

  async updateLittleUserWallet(params: {
    littleWalletId: string;
    accountName: string;
  }): Promise<void> {
    const littleWallet = await this.littleAppWalletRepo.findOne({
      where: {
        id: params.littleWalletId,
      },
    });

    if (!littleWallet) {
      throw new AppInputException('Invalid little Wallet ID');
    }

    await this.walletService.updateWallet({
      walletId: littleWallet.walletId,
      accountName: `Little - ${params.accountName}`,
    });
  }

  async getLittleUserWallets(littleUserId: string): Promise<LittleWalletDto[]> {
    const littleUserWallets = await this.littleAppWalletRepo.findAll({
      where: {
        littleUserId,
      },
    });

    const wallets: LittleWalletDto[] = [];

    for (const littleWallet of littleUserWallets) {
      const wallet = await this.walletService.getUserAccountByWalletId(
        littleWallet.walletId,
      );
      wallets.push({
        accountNumber: wallet.accountNumber,
        nubanAccountNumber: wallet.walletProviders[0]?.providerAccountNumber,
        walletId: wallet.walletId,
        littleWalletId: littleWallet.id,
        accountName: wallet.accountName,
        balance: Number(wallet.balance),
        ownerId: wallet.ownerId,
        organizationId: wallet.organizationId,
      });
    }

    return wallets;
  }

  async getLittleUserWallets2(userId: string): Promise<LittleWalletDto[]> {
    const userWallets = await this.walletRepo.findAll({
      where: {
        ownerId: userId,
      },
    });

    const wallets: LittleWalletDto[] = [];

    for (const littleWallet of userWallets) {
      const wallet = await this.walletService.getUserAccountByWalletId(
        littleWallet.id,
      );
      wallets.push({
        accountNumber: wallet.accountNumber,
        nubanAccountNumber: wallet.walletProviders[0]?.providerAccountNumber,
        walletId: wallet.walletId,
        littleWalletId: littleWallet.id,
        accountName: wallet.accountName,
        balance: Number(wallet.balance),
        ownerId: wallet.ownerId,
        organizationId: wallet.organizationId,
      });
    }

    return wallets;
  }

  async getLittleUserWallets3(userId: string): Promise<LittleWalletDto[]> {
    const userWallets = await this.walletRepo.findAll({
      where: {
        ownerId: userId,
      },
    });

    const wallets: LittleWalletDto[] = [];

    for (const littleWallet of userWallets) {
      const getLittleWallet = await this.littleAppWalletRepo.findOne({
        where: {
          walletId: littleWallet.id,
        },
      });
      if (getLittleWallet && getLittleWallet.type == LITTLE_APP_WALLET_TYPE.CHILD_SPEND_WALLET) {
        const wallet = await this.walletService.getUserAccountByWalletId(
          littleWallet.id,
        );
        let cardRequested = false;
        const nfcCard = await this.nfcCardRepo.findOne({
          where: {
            walletId: littleWallet.id,
          },
        });
        if (nfcCard) {
          cardRequested = true;
        }
        wallets.push({
          accountNumber: wallet.accountNumber,
          nubanAccountNumber: wallet.walletProviders[0]?.providerAccountNumber,
          walletId: wallet.walletId,
          littleWalletId: littleWallet.id,
          accountName: wallet.accountName,
          balance: Number(wallet.balance),
          ownerId: wallet.ownerId,
          organizationId: wallet.organizationId,
          cardRequested,
        });
      }
    }

    return wallets;
  }

  async getLittleUserWallets4(userId: string): Promise<LittleWalletDto[]> {
    const userWallets = await this.walletRepo.findAll({
      where: {
        ownerId: userId,
      },
    });

    const wallets: LittleWalletDto[] = [];

    for (const littleWallet of userWallets) {
      const getLittleWallet = await this.littleAppWalletRepo.findOne({
        where: {
          walletId: littleWallet.id,
        },
      });
      if (getLittleWallet && getLittleWallet.type == LITTLE_APP_WALLET_TYPE.PARENT_WALLET) {
        const wallet = await this.walletService.getUserAccountByWalletId(
          littleWallet.id,
        );
        let cardRequested = false;
        const nfcCard = await this.nfcCardRepo.findOne({
          where: {
            walletId: littleWallet.id,
          },
        });
        if (nfcCard) {
          cardRequested = true;
        }
        wallets.push({
          accountNumber: wallet.accountNumber,
          nubanAccountNumber: wallet.walletProviders[0]?.providerAccountNumber,
          walletId: wallet.walletId,
          littleWalletId: littleWallet.id,
          accountName: wallet.accountName,
          balance: Number(wallet.balance),
          ownerId: wallet.ownerId,
          organizationId: wallet.organizationId,
          cardRequested,
        });
      }
    }

    return wallets;
  }

  async getLittleParentWallet(littleUserId: string, config: {
    createWallet?: boolean;
    bvn?: string;
    nin?: string;
  } = {}): Promise<LittleWalletDto> {
    let pWallet: any;
    try {
      pWallet = await this.getLittleUserdWallet(
        littleUserId,
        LITTLE_APP_WALLET_TYPE.PARENT_WALLET,
      );
    } catch (error) {
      if (config.createWallet && config.createWallet === true) {
        if (!config.bvn && !config.nin) throw new AppInputException('BVN or NIN is required!');
        const littleParent = await this.littleUserRepo.findOne({
          where: {
            id: littleUserId,
          },
        });
        if (!littleParent) throw new AppInputException('Invalid little parent user ID');
        const parentUser = await this.userRepo.findOne({
          where: {
            id: littleParent.userId,
          },
        });
        if (!parentUser) throw new AppInputException('Invalid parent user ID');
        await this.createLittleParentWallet({
          littleParentUserId: littleParent.id,
          accountName: `Little - ${parentUser.firstName}`,
          bvn: config.bvn,
          nin: config.nin,
        });
        pWallet = await this.getLittleUserdWallet(
          littleUserId,
          LITTLE_APP_WALLET_TYPE.PARENT_WALLET,
        );
      }
    }
    return pWallet;
  }

  async getLittleStaffWallets(userId: string): Promise<LittleWalletDto[]> {
    const userWallets = await this.walletRepo.findAll({
      where: {
        ownerId: userId,
      },
    });

    const wallets: LittleWalletDto[] = [];

    for (const littleWallet of userWallets) {
      const getLittleWallet = await this.littleAppWalletRepo.findOne({
        where: {
          walletId: littleWallet.id,
        },
      });
      if (getLittleWallet && getLittleWallet.type == LITTLE_APP_WALLET_TYPE.STAFF_SPEND_WALLET) {
        const wallet = await this.walletService.getUserAccountByWalletId(
          littleWallet.id,
        );
        let cardRequested = false;
        const nfcCard = await this.nfcCardRepo.findOne({
          where: {
            walletId: littleWallet.id,
          },
        });
        if (nfcCard) {
          cardRequested = true;
        }
        wallets.push({
          accountNumber: wallet.accountNumber,
          nubanAccountNumber: wallet.walletProviders[0]?.providerAccountNumber,
          walletId: wallet.walletId,
          littleWalletId: littleWallet.id,
          accountName: wallet.accountName,
          balance: Number(wallet.balance),
          ownerId: wallet.ownerId,
          organizationId: wallet.organizationId,
          cardRequested,
        });
      }
    }

    return wallets;
  }

  async getLittleUserdWallet(
    littleUserId: string,
    type: LITTLE_APP_WALLET_TYPE,
  ): Promise<LittleWalletDto> {
    const littleUserWallet = await this.littleAppWalletRepo.findOne({
      where: {
        littleUserId,
        type,
      },
    });

    if (!littleUserWallet) {
      if (type == LITTLE_APP_WALLET_TYPE.PARENT_WALLET) throw new AppInputException('Parent wallet not found!!!');
      throw new AppInputException('Little wallet not found!!!');
    }

    const wallet = await this.walletService.getUserAccountByWalletId(
      littleUserWallet.walletId,
    );
    return {
      ...this.walletToDto(wallet, littleUserWallet.id),
      balance: Number(wallet.balance),
      littleWalletId: littleUserWallet.id,
    };
  }

  async getLittleOrganizationSettlementWallet(
    organizationId: string,
  ): Promise<LittleWalletDto> {
    const littleOrg = await this.littleOrgRepo.findOne({
      where: {
        organizationId,
      },
    });

    if (!littleOrg) {
      throw new AppInputException(
        'Organization not a member of the little app!!!',
      );
    }

    const littleUserWallets = await this.littleAppWalletRepo.findAll({
      where: {
        littleUserId: littleOrg.id,
      },
    });

    if (!littleUserWallets[0]) {
      throw new AppInputException('No organization settlement wallet!!!');
    }

    const wallet = await this.walletService.getUserAccountByWalletId(
      littleUserWallets[0].walletId,
    );

    return {
      ...this.walletToDto(wallet, littleUserWallets[0].id),
      balance: Number(wallet.balance),
      littleWalletId: littleUserWallets[0].id,
    };
  }

  // async getTransactionsByAccountNumber(params: {
  //   accountNumber: string;
  //   pagination?: PaginationInput;
  // }): Promise<PaginatedResponseWithJoins<WalletTransactionModel>> {
  //   return this.getPaginatedWalletTransactions({
  //     pagination: params.pagination,
  //     extraFilter: {
  //       $or: [
  //         {
  //           fromAccountNumber: params.accountNumber,
  //         },
  //         {
  //           toAccountNumber: params.accountNumber,
  //         },
  //       ],
  //     },
  //   });
  // }

  async getTransactionsByAccountNumber(params: {
    accountNumber: string;
    query: PaginationQueryDto;
  }): Promise<PaginatedResponseWithJoins<TransactionByWalletDto>> {
    return this.walletService.listWalletTransactionsByAccountNumber(params);
  }

  async parentFundChild(params: {
    amount: number;
    littleUserIds: string[];
    littleParentId: string;
    narration?: string;
  }): Promise<void> {
    if (params.littleUserIds.length == 0) {
      throw new AppInputException('Cannot find any little user id');
    }

    const parentWallet = await this.getLittleParentWallet(
      params.littleParentId,
    );

    if (
      Number(parentWallet.balance) <
      params.littleUserIds.length * params.amount
    ) {
      throw new AppInputException('Insufficient balance to fund child/children');
    }

    for (const littleChildId of params.littleUserIds) {
      const littleChildWallet = await this.getLittleUserdWallet(
        littleChildId,
        LITTLE_APP_WALLET_TYPE.CHILD_SPEND_WALLET,
      );

      await this.walletService.walletToWalletTransfer({
        toAccountNumber: littleChildWallet.accountNumber,
        fromAccountNumber: parentWallet.accountNumber,
        amount: params.amount,
        memo: params.narration ?? 'Little child fund',
        ownerId: parentWallet.ownerId,
        organizationId: littleChildWallet.organizationId,
      });
    }
  }

  async emitChildrenAccountData(params: {
    organizationId: string;
  }): Promise<void> {
    const littleUsers = await this.littleUserRepo.findAll({
      where: {
        status: LITTLE_APP_USER_STATUS.ACTIVE,
        organizationId: params.organizationId,
      },
    });

    // filter by family
    const familyMap = new Map<
      string,
      {
        children: string[];
        parents: string[];
      }
    >();
    for (const user of littleUsers) {
      let family = familyMap.get(user.familyId);

      if (!family) {
        family = {
          children: [],
          parents: [],
        };

        familyMap.set(user.familyId, family);
      }

      if (user.userRole === LITTLE_APP_USER_ROLE.CHILD) {
        family.children.push(user.id);
      } else {
        family.parents.push(user.userId);
      }
    }

    for (const familyData of familyMap.values()) {
      const parentUser = await this.userRepo.findOne({
        where: {
          id: {
            [Op.in]: familyData.parents,
          },
        },
      });

      if (parentUser) {
        for (const littlChildId of familyData.children) {
          const littleChildWallets = await this.littleAppWalletRepo.findAll({
            where: {
              littleUserId: littlChildId,
            },
          });

          let org: OrganizationModel | null = null;

          if (littleChildWallets[0]) {
            const w = await this.walletService.getUserAccountWithoutBalance(
              littleChildWallets[0].walletId,
            );
            org = await this.orgRepo.findByPk(w.organizationId);

            await this.svixEventBusServcie.publish(
              new ChildAccountDetailEvent({
                schoolInfo: {
                  name: org?.name ?? '',
                },
                childAccount: {
                  accountName: w.accountName ?? '',
                  accountNumber:
                    w.walletProviders[0]?.providerAccountNumber ?? '',
                  bankName: w.walletProviders[0]?.providerBankName ?? '',
                },
                parentInfo: {
                  firstName: parentUser.firstName ?? '',
                  phoneNumber: parentUser.phoneNumber ?? '',
                  emailAddress: parentUser.emailAddress,
                },
              }),
            );
          }

          if (littleChildWallets[1]) {
            const w = await this.walletService.getUserAccountWithoutBalance(
              littleChildWallets[0].walletId,
            );
            await this.svixEventBusServcie.publish(
              new ChildAccountDetailEvent({
                schoolInfo: {
                  name: org?.name ?? '',
                },
                childAccount: {
                  accountName: w.accountName ?? '',
                  accountNumber:
                    w.walletProviders[1].providerAccountNumber ?? '',
                  bankName: w.walletProviders[1].providerBankName ?? '',
                },
                parentInfo: {
                  firstName: parentUser.firstName ?? '',
                  phoneNumber: parentUser.phoneNumber ?? '',
                  emailAddress: parentUser.emailAddress,
                },
              }),
            );
          }
        }
      }
    }
  }

  async createLittleCardPayment(params: CreateChildCardPaymentDto) {
    let childWalletInfo: any = {},
      littleUser: any = {};
    const littleWallet = await this.littleAppWalletRepo.findOne({
      where: {
        [Op.or]: {
          walletId: params.childWalletId,
          id: params.childWalletId,
        },
      },
    });
    if (littleWallet) {
      littleUser = await this.littleUserRepo.findOne({
        where: {
          id: littleWallet.littleUserId,
        },
      });
      if (!littleUser)
        throw new AppInputException('Child does not exists on little');
      if (littleUser.userRole.toUpperCase() != 'CHILD')
        throw new AppInputException('LittleWalletID not for a child.');
      childWalletInfo = await this.walletService.getUserAccountByWalletId(
        littleWallet.walletId,
      );
    } else {
      throw new AppInputException('Child wallet not on little.');
    }

    const amount = Number(params.amount);

    const createPayload: any = {
      amount,
      littleUser,
      littleWallet,
      childWalletInfo,
      query: params
    };

    if (params.paymentType.toUpperCase() === 'NEW') return await this.createNewCardPaymentRequest(createPayload);
    if (params.paymentType.toUpperCase() === 'REPLACEMENT') return await this.createCardReplacementRequest(createPayload);

    throw new AppInputException('Invalid payment type');
  }

  async sumWalletBalances(
    params: LittleAppAggregateWalletBalanceQueryDto,
  ): Promise<LittleAppAggregateWalletBalanceQueryResponseDto> {
    return this.walletService.sumVirtualBalance({
      ...params,
      appId: APP_LABELS.LITTLE_APP,
    });
  }

  async createLittleStaffCardPayment(params: CreateStaffCardPaymentDto) {
    let staffWalletInfo: any = {},
      littleUser: any = {};
    const littleWallet = await this.littleAppWalletRepo.findOne({
      where: {
        [Op.or]: {
          walletId: params.staffWalletId,
          id: params.staffWalletId,
        },
        [Op.and]: {
          type: LITTLE_APP_WALLET_TYPE.STAFF_SPEND_WALLET,
        }
      },
    });
    if (!littleWallet) throw new AppInputException('Staff wallet not on little.');

    littleUser = await this.littleUserRepo.findOne({
      where: {
        id: littleWallet.littleUserId,
        userRole: LITTLE_APP_USER_ROLE.STAFF,
      },
    });
    if (!littleUser) throw new AppInputException('Staff does not exists on little');
    staffWalletInfo = await this.walletService.getUserAccountByWalletId(
      littleWallet.walletId,
    );

    const amount = Number(params.amount);

    if (Number(staffWalletInfo.balance) < amount)
      throw new AppInputException('Insufficient funds in staff spend wallet to complete the request');

    const memo = `Little staff card payment - ${params.paymentType}`;
    
    const transferToInternal = await this.walletService.walletToWalletTransfer({
      toAccountNumber: this.INTERNAL_CARD_ACCOUNT_NUMBER,
      fromAccountNumber: staffWalletInfo.accountNumber,
      amount,
      memo,
    });

    const createPayment = await this.littleAppCardPaymentRepo.create({
      littleUserId: littleWallet.littleUserId,
      walletId: littleWallet.walletId,
      accountNumber: staffWalletInfo.accountNumber,
      parentAccountNumber: '',
      internalAccountNumber: this.INTERNAL_CARD_ACCOUNT_NUMBER,
      cardPriceSnapshot: {
        name: params.paymentType,
        price: amount,
        txRef: transferToInternal.txRef,
        txId: transferToInternal.txId,
      },
      amountDebitted: amount,
      successful: transferToInternal.successful,
    });

    setTimeout(async () => {
      const littleUser = await this.littleUserRepo.findByPk(
        littleWallet.littleUserId,
      );
      if (littleUser) {
        const staffUser = await this.userRepo.findByPk(littleUser.userId);
        const organization = await this.orgRepo.findByPk(
          littleUser.organizationId,
        );
        // plug into noco db
        const nocodb = new NocoDB();
        await nocodb.postStaffCardPayment(params.paymentType, {
          firstName: staffUser?.firstName ?? '',
          lastName: staffUser?.lastName ?? '',
          school: organization?.name ?? '',
          staffWalletId: littleWallet.walletId,
          schoolId: littleUser.littleOrganizationId ?? littleUser.organizationId ?? '',
          email: staffUser?.emailAddress ?? '',
          phone: staffUser?.phoneNumber ?? '',
          userId: staffUser?.id ?? '',
        });
      }
    }, 500);

    if (createPayment) {
      this.eventEmitter.emit('little.card.payment', {
        littleUserId: littleWallet.littleUserId,
        walletId: littleWallet.walletId,
        action: params.paymentType,
        txRef: transferToInternal.txRef,
        amount,
      });
    }

    return {
      userId: littleUser.userId,
      ...createPayment.dataValues,
      littleOrganizationId: littleUser.littleOrganizationId,
      organizationId: littleUser.organizationId,
    };
  }

  async deleteLittleNewCardRequest(requestid: string) {
    const request = await this.littleAppNewCardRepo.findOne({
      where: {
        id: requestid,
      },
    });
    if (!request) throw new AppInputException('Card Request not found');
    if (request.paymentStatus === LITTLE_CARD_PAYMENT_STATUS.PAID) throw new AppInputException('Card Request already paid');
    await this.littleAppNewCardRepo.destroy({
      where: {
        id: requestid,
      },
    });
    return request;
  }

  async deleteLittleReplacementCardRequest(requestid: string) {
    const request = await this.littleAppCardReplacementRepo.findOne({
      where: {
        id: requestid,
      },
    });
    if (!request) throw new AppInputException('Card Request not found');
    await this.littleAppCardReplacementRepo.destroy({
      where: {
        id: requestid,
      },
    });
    return request;
  }

  async updateLittleReplacementCardRequest(requestid: string, params: UpdateLittleCardReplacementStatusDto ) {
    const request = await this.littleAppCardReplacementRepo.findOne({
      where: {
        id: requestid,
      },
    });
    if (!request) throw new AppInputException('Card Request not found');
    const status = ['ready_to_replace', 'ready_to_print', 'printed', 'dispatched', 'delivered'];
    if (params.status) {
      if (!status.includes(params.status)) throw new AppInputException('Invalid status');
      request.status = params.status;
    }
    if (params.childPassport) {
      request.childPassport = params.childPassport;
    }
    await request.save();

    return request;
  }

  async updateLittleNewCardRequest(requestid: string, params: UpdateLittleNewCardDto) {
    const request = await this.littleAppNewCardRepo.findOne({
      where: {
        id: requestid,
      },
    });
    if (!request) throw new AppInputException('Card Request not found');
    const status = ['pending', 'ready_to_onboard', 'ready_to_print', 'printed', 'dispatched', 'delivered'];
    if (params.onboardingStatus) {
      if (!status.includes(params.onboardingStatus)) throw new AppInputException('Invalid onboarding status');
      request.onboardingStatus = params.onboardingStatus;
    }
    if (params.paymentStatus) {
      const paymentStatus: any = Object.values(LITTLE_CARD_PAYMENT_STATUS);
      if (!paymentStatus.includes(params.paymentStatus)) throw new AppInputException('Invalid payment status');
      request.paymentStatus = params.paymentStatus;
    }
    if (params.cardPan) {
      request.cardPan = params.cardPan;
    }
    if (params.txId) {
      request.txId = params.txId ?? request.txId;
    }

    if (params.childPassport) {
      request.childPassport = params.childPassport;
    }

    await request.save();
  }

  async listLittleNewCardRequests(params: {
    queryInput: HttpFullQuery;
  }) {

    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      $and: [
        {
          deletedAt: null,
        },
      ],
    });

    params.queryInput = mergedInput;

    if (params.queryInput.filterWithJoin) {
      const filter: Record<string, any> = {
        filter: params.queryInput.filterWithJoin.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.littleAppNewCardRepo
        .query(filter)
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      const filter: Record<string, any> = {
        filter: params.queryInput.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.littleAppNewCardRepo.query(filter).execute();
    }
  }

  async listLittleReplacementCardRequests(params: {
    queryInput: HttpFullQuery;
  }) {

    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      $and: [
        {
          deletedAt: null,
        },
      ],
    });

    params.queryInput = mergedInput;

    if (params.queryInput.filterWithJoin) {
      const filter: Record<string, any> = {
        filter: params.queryInput.filterWithJoin.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.littleAppCardReplacementRepo
        .query(filter)
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      const filter: Record<string, any> = {
        filter: params.queryInput.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.littleAppCardReplacementRepo.query(filter).execute();
    }
  }

  async littleCardNewPaymentJob() {
    const pendingOnboarding = await this.littleAppNewCardRepo.findAll({
      where: {
        paymentStatus: LITTLE_CARD_PAYMENT_STATUS.PAID,
        onboardingStatus: LITTLE_CARD_ONBOARDING_STATUS.PENDING,
      },
    });
    if (pendingOnboarding.length > 0) {
      for (const onboarding of pendingOnboarding) {
        onboarding.onboardingStatus = LITTLE_CARD_ONBOARDING_STATUS.READY_TO_ONBOARD;
        await onboarding.save();
      }
    }

    const getChildAccountFunded = async (params: {
      childUserId: string, 
      amount: number,
      childWalletId: string,
    }) => {
      const childWallet = await this.walletService.getUserAccountByWalletId(params.childWalletId);
      const balance = Number(childWallet.balance);
      if (balance >= params.amount) {
        return {
          accountNumber: childWallet.accountNumber,
          walletId: childWallet.walletId,
        }
      }
      const littleUser = await this.littleUserRepo.findOne({
        where: {
          userId: params.childUserId,
        },
      });
      if (!littleUser) return false;
      const littleWallets = await this.littleAppWalletRepo.findAll({
        where: {
          littleUserId: littleUser.id,
          type: LITTLE_APP_WALLET_TYPE.CHILD_SPEND_WALLET,
        },
      });
      if (littleWallets.length > 0) {
        for (const littleWallet of littleWallets) {
          const wallet = await this.walletService.getUserAccountByWalletId(littleWallet.walletId);
          if (Number(wallet.balance) <= 0) return false;
          if (Number(wallet.balance) >= params.amount) {
            return {
              accountNumber: wallet.accountNumber,
              walletId: wallet.walletId,
            }
          }
        }
      }
      return false;
    };

    // Got here. Now we need to check for new card payments and card replacements.
    let successfulNewCardPayments = 0, successfulCardReplacements = 0;

    // NEW CARD PAYMENT
    try {
      const pendingPayments = await this.littleAppNewCardRepo.findAll({
        where: {
          paymentStatus: LITTLE_CARD_PAYMENT_STATUS.PENDING,
        },
      });
      if (pendingPayments.length > 0) {
        for (const payment of pendingPayments) {
          try {
            const amount = Number(payment.amount);
            const childWallet = await getChildAccountFunded({
              childUserId: payment.childUserId,
              amount,
              childWalletId: payment.childWalletId,
            });
            if (childWallet !== false) {
              const transferToInternal = await this.walletService.walletToWalletTransfer({
                toAccountNumber: this.INTERNAL_CARD_ACCOUNT_NUMBER,
                fromAccountNumber: childWallet.accountNumber,
                amount,
                memo: `Little child new card payment`,
              });
              if (transferToInternal.successful) {
                await this.littleAppNewCardRepo.update({
                  paymentStatus: LITTLE_CARD_PAYMENT_STATUS.PAID,
                  txId: transferToInternal.txId,
                  onboardingStatus: LITTLE_CARD_ONBOARDING_STATUS.READY_TO_ONBOARD,
                }, {
                  where: {
                    id: payment.id,
                  },
                });
                successfulNewCardPayments += 1;
    
                this.eventEmitter.emit('little.card.payment', {
                  littleUserId: payment.littleUserId,
                  walletId: childWallet.walletId,
                  action: 'new',
                  txRef: transferToInternal.txRef,
                  amount,
                  status: LITTLE_CARD_PAYMENT_STATUS.PAID,
                });
    
                const littleUser = await this.littleUserRepo.findByPk(payment.littleUserId);
                if (littleUser) {
                  this.sendCardPaymentNotificationToParent({
                    organizationId: payment.schoolId,
                    familyId: littleUser.familyId,
                    userId: payment.childUserId,
                  }).then(() => {
                    // this.logger.log('Notification sent to parent');
                  });
                }
              }
            }
          } catch (error) {
            // console.log(error);
          }
        }
      }
    } catch (error) {
      // console.log(error);
    }

    // CARD REPLACEMENT PAYMENT
    try {
      const pendingPayments = await this.littleAppCardReplacementRepo.findAll({
        where: {
          txId: null,
        },
      });
      if (pendingPayments.length > 0) {
        for (const payment of pendingPayments) {
          try {
            const amount = Number(payment.amount);
            if (amount > 10) {
              const childWallet = await getChildAccountFunded({
                childUserId: payment.childUserId,
                amount,
                childWalletId: payment.childWalletId,
              });
              if (childWallet !== false) {
                const transferToInternal = await this.walletService.walletToWalletTransfer({
                  toAccountNumber: this.INTERNAL_CARD_ACCOUNT_NUMBER,
                  fromAccountNumber: childWallet.accountNumber,
                  amount,
                  memo: `Little child card replacement payment`,
                });
                if (transferToInternal.successful) {
                  await this.littleAppCardReplacementRepo.update({
                    txId: transferToInternal.txId,
                  }, {
                    where: {
                      id: payment.id,
                    },
                  });
                  successfulCardReplacements += 1;
      
                  this.eventEmitter.emit('little.card.payment', {
                    littleUserId: payment.littleUserId,
                    walletId: childWallet.walletId,
                    action: 'replacement',
                    txRef: transferToInternal.txRef,
                    amount,
                    status: LITTLE_CARD_PAYMENT_STATUS.PAID,
                  });
      
                  const littleUser = await this.littleUserRepo.findByPk(payment.littleUserId);
                  if (littleUser) {
                    this.sendCardPaymentNotificationToParent({
                      organizationId: payment.schoolId,
                      familyId: littleUser.familyId,
                      userId: payment.childUserId,
                    }).then(() => {
                      // this.logger.log('Notification sent to parent');
                    });
                  }
                }
              }
            }
          } catch (error) {
          }
        }
      }
    } catch (error) {}

    return {
      successfulCardReplacements,
      successfulNewCardPayments,
    };
  }

  async littleCardNewSinglePaymentQuery(params: {childWalletId: string}) {
    const pendingPayments = await this.littleAppNewCardRepo.findAll({
      where: {
        paymentStatus: LITTLE_CARD_PAYMENT_STATUS.PENDING,
        childWalletId: params.childWalletId,
      },
    });
    if (pendingPayments.length > 0) {
      for (const payment of pendingPayments) {
        const amount = Number(payment.amount);
        const childWallet = await this.walletService.getUserAccountByWalletId(payment.childWalletId);
        const balance = Number(childWallet.balance);
        if (balance >= amount) {
          const transferToInternal = await this.walletService.walletToWalletTransfer({
            toAccountNumber: this.INTERNAL_CARD_ACCOUNT_NUMBER,
            fromAccountNumber: childWallet.accountNumber,
            amount,
            memo: `Little child new card payment`,
          });
          if (transferToInternal.successful) {
            await this.littleAppNewCardRepo.update({
              paymentStatus: LITTLE_CARD_PAYMENT_STATUS.PAID,
              txId: transferToInternal.txId,
              onboardingStatus: LITTLE_CARD_ONBOARDING_STATUS.READY_TO_ONBOARD,
            }, {
              where: {
                id: payment.id,
              },
            });

            this.eventEmitter.emit('little.card.payment', {
              littleUserId: payment.littleUserId,
              walletId: childWallet.walletId,
              action: 'new',
              txRef: transferToInternal.txRef,
              amount,
              status: LITTLE_CARD_PAYMENT_STATUS.PAID,
            });

            const littleUser = await this.littleUserRepo.findByPk(payment.littleUserId);
            if (littleUser) {
              this.sendCardPaymentNotificationToParent({
                organizationId: payment.schoolId,
                familyId: littleUser.familyId,
                userId: payment.childUserId,
              }).then(() => {
                this.logger.log('Notification sent to parent');
              });
            }
          }
        } else {
          throw new AppInputException('Insufficient funds in child wallet to complete the request');
        }
      }
    }
  }

  private async getPaginatedWalletTransactions(params: {
    extraFilter: Record<string, any>;
    pagination?: PaginationInput;
  }): Promise<PaginatedResponseWithJoins<WalletTransactionModel>> {
    let pagination: PaginationInput = {
      order: FilterQueryOrder.OLDEST_FIRST,
      pageNumber: 1,
      pageSize: 50,
    };

    if (params.pagination && params.pagination.filter) {
      const filter = {
        $and: [params.extraFilter, params.pagination.filter],
      };
      pagination = {
        ...params.pagination,
        filter,
      };
    } else if (params.pagination) {
      pagination = params.pagination;
    }

    const transactions =
      await this.walletTransactionService.listPaginatedWalletTransactions({
        pagination,
      });

    return transactions;
  }

  private walletToDto(
    wallet: IWallet,
    littleWalletId: string,
  ): LittleWalletDto {
    return {
      accountNumber: wallet.accountNumber,
      nubanAccountNumber:
        wallet.walletProviders[0]?.providerAccountNumber ?? '',
      nubanBankName: wallet.walletProviders[0]?.providerBankName ?? '',
      walletId: wallet.walletId,
      organizationId: wallet.organizationId,
      littleWalletId: littleWalletId,
      accountName: wallet.accountName,
      balance: Number(wallet.balance),
      ownerId: wallet.ownerId,
    };
  }

  private async sendCardPaymentNotificationToParent(params: {
    organizationId: string, 
    familyId: string, 
    userId: string
  }) {
    const organization = await this.orgRepo.findByPk(params.organizationId);
    if (!organization) return;
    // send notification to parent
    const parentOnLittle = await this.littleUserRepo.findOne({
      where: {
        familyId: params.familyId,
        userRole: LITTLE_APP_USER_ROLE.PARENT,
      },
    });
    if (!parentOnLittle) return;
    const parentUser = await this.userRepo.findByPk(parentOnLittle.userId);
    if (parentUser) {
      const childUser = await this.userRepo.findByPk(params.userId);
      if (!childUser) return;
      const parentName = parentUser.firstName +' '+ parentUser.lastName;
      const message = [
        `💰 Little Card Confirmation`,
        '',
        `Dear ${parentName},`,
        ' ',
        `We are pleased to inform you that your Child's  card request has been received. `,
        `The card is currently being processed and will be shipped to your child’s school.`,
        `For Lagos deliveries: Cards are shipped every Friday upon payment confirmation.`,
        `For outside Lagos: Please allow 4-5 working days for shipment after payment confirmation.`,
        '',
        'Thank you for choosing Little!',
        'Best regards,',
        'Little Team 💚',
      ];

      if (parentUser.phoneNumber) {
        await this.chatService.sendWhatsAppMessage(
          parentUser.phoneNumber,
          this.chatService.formatMessage(message),
        );
      }
      this.firebaseNotif.cardRequestNotif(parentOnLittle.deviceToken)
      if (parentUser.emailAddress) {
        await this.emailService.sendTemplatedMail({
          to: [parentUser.emailAddress],
          subject: `Little Card Payment Confirmation`,
          templateName: 'little_card_request',
          templateParams: {
            parentName,
          },
        });
      }
    }
  }

  private async createNewCardPaymentRequest(params: LittleCardPaymentRequestType) {
    const memo = `Little child new card payment`;
    let txRef: string = '';
    const balance = Number(params.childWalletInfo.balance);
    const {childUser, organization, parentUser} = await this.getParentChildAndOrganizationFromParams(params);

    if (params.query.cardType === 'id_card') {
      if (!params.query.studentType) throw new AppInputException('Student type is required for ID card payment');
    }

    const payload: any = {
      paymentStatus: LITTLE_CARD_PAYMENT_STATUS.PENDING,
      onboardingStatus: LITTLE_CARD_ONBOARDING_STATUS.PENDING,
      cardType: params.query.cardType,
      schoolId: params.littleUser.organizationId,
      childPassport: params.query.childPassport ?? '',
      childWalletId: params.littleWallet.walletId,
      schoolName: organization.name,
      childFirstName: childUser.firstName,
      childLastName: childUser.lastName,
      childUserId: childUser.id,
      littleUserId: params.littleUser.id,
      amount: params.amount,
      parentEmailAddress: parentUser.emailAddress,
      parentPhoneNumber: parentUser.phoneNumber,
      studentType: params.query.studentType ? params.query.studentType.toLowerCase() : '',
      class: params.query.childClass ?? '',
    };

    if (params.amount < 1000) throw new AppInputException('Invalid New Card amount.');

    if (params.cardHolderAmount) {
      params.cardHolderAmount = Number(params.cardHolderAmount);
      if (params.cardHolderAmount < 500) throw new AppInputException('Invalid Card holder amount');
    }

    const newTotal = params.amount + (params.cardHolderAmount ?? 0);

    if (params.cardHolderAmount) {
      payload.cardHolderChargeSpecified = true;
      payload.cardHolderCharge = params.cardHolderAmount;
      if (balance >= params.cardHolderAmount) {
        const cardHolderPayment = await this.walletService.walletToWalletTransfer({
          toAccountNumber: this.INTERNAL_CARD_ACCOUNT_NUMBER,
          fromAccountNumber: params.childWalletInfo.accountNumber,
          amount: params.cardHolderAmount,
          memo: 'Little child card holder payment',
        });
        if (cardHolderPayment.successful) {
          payload.cardHolderPaid = true;
        }
        else {
          params.amount = newTotal;
        }
      } else {
        params.amount = newTotal;
      }
    }

    if (params.query.childGender) payload.childGender = params.query.childGender;

    if (params.query.chargeWallet && balance >= params.amount) {
      const transferToInternal = await this.walletService.walletToWalletTransfer({
        toAccountNumber: this.INTERNAL_CARD_ACCOUNT_NUMBER,
        fromAccountNumber: params.childWalletInfo.accountNumber,
        amount: params.amount,
        memo,
      });
      if (transferToInternal.successful) {
        payload.paymentStatus = LITTLE_CARD_PAYMENT_STATUS.PAID;
        payload.txId = transferToInternal.txId;
        txRef = transferToInternal.txRef;
        payload.onboardingStatus = LITTLE_CARD_ONBOARDING_STATUS.READY_TO_ONBOARD;
      }
    }

    const createRequest = await this.littleAppNewCardRepo.create(payload);

    if (params.query.chargeWallet && createRequest.txId) {
      this.eventEmitter.emit('little.card.payment', {
        littleUserId: params.littleWallet.littleUserId,
        walletId: params.littleWallet.walletId,
        action: params.query.paymentType,
        txRef,
        amount: params.amount,
        status: createRequest.paymentStatus,
      });

      this.sendCardPaymentNotificationToParent({
        organizationId: createRequest.schoolId,
        familyId: params.littleUser.familyId,
        userId: params.littleUser.userId,
      }).then(() => {
        this.logger.log('Notification sent to parent');
      });
    }

    return createRequest;
  }

  private async createCardReplacementRequest(params: LittleCardPaymentRequestType) {
    const memo = `Little child card replacement payment`;
    let txRef: string = '';
    const balance = Number(params.childWalletInfo.balance);
    const {childUser, organization, parentUser} = await this.getParentChildAndOrganizationFromParams(params);

    if (params.query.cardType === 'id_card') {
      if (!params.query.studentType) throw new AppInputException('Student type is required for ID card payment');
    }

    const payload: any = {
      status: 'ready_to_replace',
      cardType: params.query.cardType,
      schoolId: params.littleUser.organizationId,
      childPassport: params.query.childPassport ?? '',
      childWalletId: params.littleWallet.walletId,
      schoolName: organization.name,
      childFirstName: childUser.firstName,
      childLastName: childUser.lastName,
      childUserId: childUser.id,
      littleUserId: params.littleUser.id,
      amount: params.amount,
      parentEmailAddress: parentUser.emailAddress,
      parentPhoneNumber: parentUser.phoneNumber,
      studentType: params.query.studentType ? params.query.studentType.toLowerCase() : '',
      class: params.query.childClass ?? '',
    };

    if (params.query.childGender) payload.childGender = params.query.childGender;

    if (params.amount < 1000) throw new AppInputException('Invalid Card replacement amount.');

    const newTotal = params.amount + (params.cardHolderAmount ?? 0);

    if (params.cardHolderAmount) {
      params.cardHolderAmount = Number(params.cardHolderAmount);
      if (params.cardHolderAmount < 500) throw new AppInputException('Invalid Card holder amount');
      if (params.cardHolderAmount < balance) throw new AppInputException('Insufficient child wallet balance for card holder.');
      if (newTotal > balance) throw new AppInputException('Insufficient funds in child wallet for card holder and card replacement.');
      payload.cardHolderChargeSpecified = true;
      payload.cardHolderCharge = params.cardHolderAmount;
    }

    if (params.cardHolderAmount) {
      const cardHolderPayment = await this.walletService.walletToWalletTransfer({
        toAccountNumber: this.INTERNAL_CARD_ACCOUNT_NUMBER,
        fromAccountNumber: params.childWalletInfo.accountNumber,
        amount: params.cardHolderAmount,
        memo: 'Little child card holder payment',
      });
      if (cardHolderPayment.successful) {
        payload.cardHolderPaid = true;
      }
    }
 
    if (params.amount > balance) throw new AppInputException('Insufficient funds in child wallet for card replacement.');
    const transferToInternal = await this.walletService.walletToWalletTransfer({
      toAccountNumber: this.INTERNAL_CARD_ACCOUNT_NUMBER,
      fromAccountNumber: params.childWalletInfo.accountNumber,
      amount: params.amount,
      memo,
    });
    if (transferToInternal.successful) {
      payload.txId = transferToInternal.txId;
      txRef = transferToInternal.txRef;
    } else {
      throw new AppInputException('Failed to complete card replacement payment. Please try again later.');
    }

    const createRequest = await this.littleAppCardReplacementRepo.create(payload);

    if (params.query.chargeWallet && createRequest.txId) {
      this.eventEmitter.emit('little.card.payment', {
        littleUserId: params.littleWallet.littleUserId,
        walletId: params.littleWallet.walletId,
        action: params.query.paymentType,
        txRef,
        amount: params.amount,
      });

      this.sendCardPaymentNotificationToParent({
        organizationId: createRequest.schoolId,
        familyId: params.littleUser.familyId,
        userId: params.littleUser.userId,
      }).then(() => {
        this.logger.log('Notification sent to parent');
      });
    }

    return createRequest;
  }

  private async getParentChildAndOrganizationFromParams(params: LittleCardPaymentRequestType) {
    const balance = Number(params.childWalletInfo.balance);
    const childUser = await this.userRepo.findByPk(params.littleUser.userId);
    if (!childUser) throw new AppInputException('Child user not found');
    const organization = await this.orgRepo.findByPk(
      params.littleUser.organizationId,
    );
    if (!organization) throw new AppInputException('Organization not found');
    const parentOnLittle = await this.littleUserRepo.findOne({
      where: {
        familyId: params.littleUser.familyId,
        userRole: LITTLE_APP_USER_ROLE.PARENT,
      },
    });
    if (!parentOnLittle) throw new AppInputException('Parent not found on Little');
    const parentUser = await this.userRepo.findByPk(parentOnLittle.userId);
    if (!parentUser) throw new AppInputException('Parent user not found');

    return {balance, childUser, organization, parentUser};
  }
}
