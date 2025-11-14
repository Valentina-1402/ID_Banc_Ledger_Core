/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import PosTerminalProfileModel from 'src/core/database/models/pos-profile.model';
import PosTerminalModel from 'src/core/database/models/pos-terminal.model';
import { PosTerminalProfileRepository } from 'src/core/database/repositories/pos-profile.repo';
import { PosTerminalRepository } from 'src/core/database/repositories/pos-terminal.repo';
import { PosTransactionRepository } from 'src/core/database/repositories/pos-transactions.repo';
import { AppInputException } from 'src/core/exceptions';
import {
  POS_OWNER_TYPE,
  POS_SETTLEMENT_FREQUENCY,
  POS_SETTLEMENT_TYPE,
  POS_TERMINAL_TYPE,
  POS_TRANSACTION_STATUS,
} from 'src/core/types/enums/pos.enums';
import { GeneratorUtil } from 'src/core/utils/generator.util';
import { WalletService } from '../wallet/wallet.service';
import { Op } from 'sequelize';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import * as bcrypt from 'bcryptjs';
import {
  CardBalanceReponseDto,
  CardWalletDto,
  PosEndOfDaySummaryResponse,
  PosTransactionDto,
  RecordPosReceiptPrintActivityDto,
  SettlementAccountDetail,
  UserNfcCardDto,
} from './dto';
import { SettlementService } from './settlement/settlement.service';
import { AuthService } from '../auth/auth.service';
import { DateUtil } from 'src/core/utils/date';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import { NfcCardsRepository } from 'src/core/database/repositories/nfc-cards.repo';
import { UserService } from '../user/user.service';
import { TransactionLimitService } from '../transaction-limit/transaction-limit.service';
import { TransactionLimitInterval, TransactionLimitType } from 'src/core/types/enums/transaction-limit.enum';
import { NfcCardsService } from '../cards/nfc.service';
import { StringUtil } from 'src/core/utils/string-util';
import { AccessLocationRepository } from 'src/core/database/repositories/access-locations.repo';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { TransactionLimitRepository } from 'src/core/database/repositories/transaction-limit.repo';
import { TransactionLimitResponse } from '../wallet/dto/wallet.dto';

@Injectable()
export class PosTerminalService {
  constructor(
    @Inject(APP_REPOSITORIES.POS_PROFILE)
    private readonly posProfileRepo: PosTerminalProfileRepository,
    @Inject(APP_REPOSITORIES.POS_TERMINAL)
    private readonly posTerminalRepo: PosTerminalRepository,
    @Inject(APP_REPOSITORIES.POS_TRANSACTION)
    private readonly posTransactionRepo: PosTransactionRepository,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly organizationRepo: OrganizationRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepo: UserRepository,
    @Inject(APP_REPOSITORIES.NFC_CARD)
    private readonly nfcCardRepo: NfcCardsRepository,
    private readonly walletService: WalletService,
    private readonly settlementService: SettlementService,
    private readonly authService: AuthService,
    private readonly userService: UserService,
    private readonly transactionLimitService: TransactionLimitService,
    private readonly nfcCardService: NfcCardsService,
    @Inject(APP_REPOSITORIES.ACCESS_LOCATIONS)
    private readonly accessLocationRepository: AccessLocationRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(APP_REPOSITORIES.TRANSACTION_LIMIT)
    private readonly transactionLimitRepo: TransactionLimitRepository,
  ) {}

  async createPosProfile(params: {
    profileType: POS_OWNER_TYPE;
    name: string;
    description?: string;
    ownerId: string;
    settlement: {
      frequency: POS_SETTLEMENT_FREQUENCY;
      account: SettlementAccountDetail;
      type: POS_SETTLEMENT_TYPE;
    };
    appId?: string;
  }): Promise<string> {
    if (
      !params.settlement.account.external &&
      !params.settlement.account.walletId
    ) {
      throw new AppInputException('Settlement account is missing!!!');
    }

    if (params.profileType === POS_OWNER_TYPE.ORGANIZATION) {
      const org = await this.organizationRepo.findByPk(params.ownerId);

      if (!org) {
        throw new AppInputException('Invalid organization ID');
      }
    } else {
      const user = await this.userRepo.findByPk(params.ownerId);

      if (!user) {
        throw new AppInputException('Invalid owner ID');
      }
    }

    if (params.settlement.account.walletId) {
      try {
        await this.walletService.getUserAccountByWalletId(
          params.settlement.account.walletId,
        );
      } catch (error) {
        throw new AppInputException('Invalid settlement wallet ID!!!');
      }
    }

    if (
      params.settlement.type === POS_SETTLEMENT_TYPE.MANUAL &&
      params.settlement.frequency !== POS_SETTLEMENT_FREQUENCY.MANUAL
    ) {
      throw new AppInputException(
        'Manual settlement type must have manual settlement frequency',
      );
    }

    if (
      params.settlement.type === POS_SETTLEMENT_TYPE.AUTOMATIC &&
      params.settlement.frequency === POS_SETTLEMENT_FREQUENCY.MANUAL
    ) {
      throw new AppInputException(
        'Auto settlement type must have auto settlement frequency',
      );
    }

    const profile = await this.posProfileRepo.create({
      name: params.name,
      description: params.description,
      ownerId: params.ownerId,
      ownerType: params.profileType,
      settlementFrequency: params.settlement.frequency,
      settlementAccount: params.settlement.account,
      appId: params.appId,
    });

    // Create current settlemetn group
    await this.settlementService.createSettlementGroup({
      posProfileId: profile.id,
      settlementType: params.settlement.type,
    });

    return profile.dataValues.id;
  }

  async listPosProfiles(ownerId: string): Promise<PosTerminalProfileModel[]> {
    const profiles = await this.posProfileRepo.findAll({
      where: {
        ownerId,
      },
    });

    return profiles;
  }

  async getPosTerminalInfo(terminalId: string): Promise<{
    id: string;
    posProfileId: string | any;
    accountNumber: string | any;
    name: string;
    terminalType: string;
    organizationId: string | any;
    accessLocationId: string | any;
  }> {
    const terminal = await this.posTerminalRepo.findOne({
      where: {
        terminalId,
      },
    });
    if (!terminal) throw new AppInputException('Invalid Terminal ID.');
    const wallet = await this.walletRepo.findOne({
      where: {
        accountNumber: terminal.accountNumber,
      },
    });
    const include = {organizationId: '', accessLocationId: ''};
    if (wallet) {
      include.organizationId = wallet.organizationId ?? '';
      const accessLocation = await this.accessLocationRepository.findOne({
        where: {
          [Op.or]: [
            {businessId: include.organizationId},
            {name: terminalId},
          ],
        }
      });
      if (accessLocation) {
        include.organizationId = accessLocation.businessId;
        include.accessLocationId = accessLocation.id;
      }
    }
    return {
      id: terminal.id,
      posProfileId: terminal.posProfileId,
      accountNumber: terminal.accountNumber,
      name: terminal.name,
      terminalType: terminal.terminalType,
      organizationId: include.organizationId,
      accessLocationId: include.accessLocationId,
    };
  }

  async listAllPosProfiles(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<PosTerminalProfileModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.posProfileRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.posProfileRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async createPosTerminal(params: {
    type: POS_TERMINAL_TYPE;
    name: string;
    externalTerminalId?: string;
    pin?: string;
  }): Promise<PosTerminalModel> {
    if (
      params.type === POS_TERMINAL_TYPE.PHYSICAL &&
      !params.externalTerminalId
    ) {
      throw new AppInputException(
        'POS Terminal ID is required for physical terminals',
      );
    }

    let terminalId = '';

    if (params.type === POS_TERMINAL_TYPE.PHYSICAL) {
      terminalId = params.externalTerminalId ?? '';
    } else {
      terminalId = GeneratorUtil.eposTerminalId();
    }

    let posPin: string | undefined = undefined;

    if (params.pin) {
      posPin = StringUtil.validateAndEncryptPosPin(params.pin);
    }

    const epos = await this.posTerminalRepo.create({
      terminalId,
      name: params.name,
      terminalType: params.type,
      terminalPin: posPin,
    });

    const wallet = await this.walletService.createPosWallet({
      accountName: params.name,
      posTerminalId: terminalId,
    });

    epos.set('accountNumber', wallet.accountNumber);
    await epos.save();

    return epos;
  }

  async assignPosTerminal(params: {
    terminalId: string;
    posProfileId: string;
    pin?: string;
  }): Promise<void> {
    const pos = await this.posTerminalRepo.findOne({
      where: {
        terminalId: params.terminalId,
      },
    });

    if (!pos) {
      throw new AppInputException('Invalid pos terminal!!!');
    }

    if (pos.dataValues.posProfileId) {
      throw new AppInputException('Pos terminal already assigned!!!');
    }

    const posProfile = await this.posProfileRepo.findByPk(params.posProfileId);

    if (!posProfile) {
      throw new AppInputException('Invalid pos profile!!!');
    }

    let posPin: string | undefined = undefined;

    if (params.pin) {
      posPin = StringUtil.validateAndEncryptPosPin(params.pin);
    }

    if (posPin) {
      pos.terminalPin = posPin;
    }

    pos.set('posProfileId', posProfile.id);

    await pos.save();
  }

  async unassignPosTerminal(params: {
    terminalId: string;
    posProfileId: string;
  }): Promise<void> {
    const pos = await this.posTerminalRepo.findOne({
      where: {
        terminalId: params.terminalId,
      },
    });

    if (!pos) {
      throw new AppInputException('Invalid pos terminal!!!');
    }

    if (!pos.dataValues.posProfileId) {
      throw new AppInputException('Pos terminal not assigned!!!');
    }

    if (pos.dataValues.posProfileId !== params.posProfileId) {
      throw new AppInputException(
        'Pos terminal not assigned to given profile!!!',
      );
    }

    pos.set('posProfileId', null);
    await pos.save();
  }

  async assignPosTerminals(params: {
    terminals: string[];
    posProfileId: string;
  }): Promise<void> {
    const pos = await this.posTerminalRepo.findAll({
      where: {
        terminalId: { [Op.in]: params.terminals },
      },
    });

    if (pos.length !== params.terminals.length) {
      throw new AppInputException('At least one pos terminal is not valid!!!');
    }

    const unassignedTerminals: string[] = [];

    for (const p of pos) {
      if (!p.dataValues.posProfileId) {
        // throw new AppInputException(
        //   'At least one Pos terminal already assigned!!!',
        // );
        unassignedTerminals.push(p.dataValues.terminalId);
      }
    }

    const posProfile = await this.posProfileRepo.findByPk(params.posProfileId);

    if (!posProfile) {
      throw new AppInputException('Invalid pos profile!!!');
    }

    await this.posTerminalRepo.update(
      {
        posProfileId: params.posProfileId,
      },
      {
        where: {
          terminalId: { [Op.in]: unassignedTerminals },
        },
      },
    );
  }

  async unassignPosTerminals(params: {
    terminals: string[];
    posProfileId: string;
  }): Promise<void> {
    const pos = await this.posTerminalRepo.findAll({
      where: {
        terminalId: { [Op.in]: params.terminals },
      },
    });

    if (pos.length !== params.terminals.length) {
      throw new AppInputException('At least one pos terminal is not valid!!!');
    }

    const assignedTerminals: string[] = [];

    for (const p of pos) {
      if (
        p.dataValues.posProfileId &&
        p.dataValues.posProfileId === params.posProfileId
      ) {
        assignedTerminals.push(p.dataValues.terminalId);
      }
    }

    const posProfile = await this.posProfileRepo.findByPk(params.posProfileId);

    if (!posProfile) {
      throw new AppInputException('Invalid pos profile!!!');
    }

    await this.posTerminalRepo.update(
      {
        posProfileId: null,
      },
      {
        where: {
          terminalId: { [Op.in]: assignedTerminals },
        },
      },
    );
  }

  // async listPosTerminals(params: {
  //   pagination?: PaginationInput;
  // }): Promise<PaginatedResponse<PosTerminalModel>> {
  //   return this.posTerminalRepo.fetchPaginatedData(params);
  // }

  // async listPosTerminalsNew(params: {
  //   queryInput: HttpFullQuery;
  // }): Promise<PaginatedResponseWithJoins<PosTerminalProfileModel>> {
  //   if (params.queryInput.filterWithJoin) {
  //     console.log(params.queryInput.filterWithJoin);
  //     return await this.posProfileRepo
  //       .query({
  //         filter: params.queryInput.filterWithJoin.filter,
  //         pageNumber: params.queryInput.pageNumber,
  //         pageSize: params.queryInput.pageSize,
  //         order: params.queryInput.order,
  //       })
  //       // .joinPosProfile(params.queryInput.filterWithJoin.joins)
  //       .join(params.queryInput.filterWithJoin)
  //       .execute();
  //   } else {
  //     return await this.posProfileRepo
  //       .query({
  //         filter: params.queryInput.filter,
  //         pageNumber: params.queryInput.pageNumber,
  //         pageSize: params.queryInput.pageSize,
  //         order: params.queryInput.order,
  //       })
  //       .execute();
  //   }
  // }

  async listPosTerminals(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<PosTerminalModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.posTerminalRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.posTerminalRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async getPosTerminalOrganization(
    terminalId: string,
  ): Promise<string | undefined> {
    const posTerminal = await this.posTerminalRepo.findOne({
      where: {
        terminalId,
      },
    });

    if (!posTerminal) {
      throw new AppInputException('Invalid pos terminal!!!');
    }

    if (!posTerminal.posProfileId) {
      throw new AppInputException('POS terminal not assigned!!!');
    }

    const posProfile = await this.posProfileRepo.findOne({
      where: {
        id: posTerminal.posProfileId,
      },
    });

    if (!posProfile) {
      throw new AppInputException('Invalid POS profile!!!');
    }

    if (posProfile.ownerType === POS_OWNER_TYPE.ORGANIZATION) {
      return posProfile.ownerId;
    }
  }

  async updatePosPin(params: {
    terminalId: string;
    pin: string;
  }): Promise<void> {
    const pin = StringUtil.validateAndEncryptPosPin(params.pin);

    const pos = await this.posTerminalRepo.findOne({
      where: {
        terminalId: params.terminalId,
      },
    });

    if (!pos) {
      throw new AppInputException('Invalid pos terminal!!!');
    }

    pos.terminalPin = pin;

    await pos.save();
  }

  async resetUserPin(params: {
    userId: string;
    oldPin: string;
    newPin: string;
  }): Promise<void> {
    const userOldPinIsValid = await this.authService.verifyUserPin(
      params.userId,
      params.oldPin,
    );

    if (!userOldPinIsValid) {
      throw new AppInputException('Invalid old pin!!!');
    }

    await this.authService.createUserPin({
      userId: params.userId,
      pin: params.newPin,
    });
  }

  async setUserPin(params: { userId: string; pin: string }): Promise<void> {
    await this.authService.createUserPin({
      userId: params.userId,
      pin: params.pin,
    });
  }

  async setUserPinByNubanAccountNumber(params: {
    nubanAccountNumber: string;
    pin: string;
  }): Promise<void> {
    const userAccount = await this.walletService.getUserAccountByProvider(
      params.nubanAccountNumber,
    );
    await this.authService.createUserPin({
      userId: userAccount.ownerId,
      pin: params.pin,
    });
  }

  async checkCardBalance(params: {
    cardPan: string;
    pin: string;
  }): Promise<CardBalanceReponseDto> {
    const { cardPan, pin } = params;
    const card = await this.nfcCardRepo.findOne({
      where: {
        pan: cardPan,
      },
    });

    if (!card) {
      throw new AppInputException('Invalid card pan!!!');
    }

    if (!card.walletId) {
      throw new AppInputException('Card is not associated with any wallet!!!');
    }

    if (!card.userId) {
      throw new AppInputException('Card is not associated with any user!!!');
    }

    const hashedPin = await this.userService.getUserHashedPin({
      userId: card.userId,
      pin,
    });

    if (!hashedPin) throw new AppInputException('user pin not found');

    const isValidPin = bcrypt.compareSync(pin, hashedPin);

    if (!isValidPin) {
      throw new AppInputException('Invalid transaction PIN!!!');
    }

    const wallet = await this.walletService.getUserAccountByWalletId(
      card.walletId,
    );

    const balance = Number(wallet.balance);

    const limit = await this.transactionLimitService.getTransactionLimit({
      type: TransactionLimitType.CARD_TRANSACTION_LIMIT,
      targetId: card.id,
    });

    // if (!limit) {
    //   limit = await this.transactionLimitService.getTransactionLimit({
    //     type: TransactionLimitType.WALLET_TRANSACTION_LIMIT,
    //     targetId: wallet.walletId,
    //   });
    // }

    return {
      balance,
      transactionLimit: limit
        ? {
            interval: limit.interval,
            type: limit.type,
            amount: limit.amount,
          }
        : undefined,
    };
  }

  async blockCard(cardPan: string): Promise<void> {
    const card = await this.nfcCardRepo.findOne({
      where: {
        pan: cardPan,
      },
    });

    if (!card) {
      throw new AppInputException('Invalid card pan!!!');
    }

    if (!card.userId) {
      throw new AppInputException('Card not assigned to user');
    }

    await this.nfcCardService.blockCard(card.id, card.userId);
  }

  async unblockCard(cardPan: string): Promise<void> {
    const card = await this.nfcCardRepo.findOne({
      where: {
        pan: cardPan,
      },
    });

    if (!card) {
      throw new AppInputException('Invalid card pan!!!');
    }

    if (!card.userId) {
      throw new AppInputException('Card not assigned to user');
    }

    await this.nfcCardService.unblockCard(card.id, card.userId);
  }

  async endOfDaySummary(params: {
    terminalId: string;
    date?: number;
  }): Promise<PosEndOfDaySummaryResponse> {
    let dateStamp = new Date().getTime();

    if (params.date) {
      dateStamp = params.date;
    }

    const endOfDay = DateUtil.endOfDay(dateStamp.toString());
    const startOfDay = DateUtil.startOfDay(dateStamp.toString());

    const posTransactions = await this.posTransactionRepo.findAll({
      where: {
        posTerminalId: params.terminalId,
        [Op.and]: [
          {
            createdAt: {
              [Op.gte]: startOfDay,
            },
          },

          {
            createdAt: {
              [Op.lte]: endOfDay,
            },
          },
        ],
      },
    });

    const totalTransactions = posTransactions.length;
    let successfulTransactions = 0;
    let failedTransactions = 0;
    let volumeOfSuccessfulTransactions = 0;
    let volumeOfFailedTransactions = 0;
    const transactions: PosTransactionDto[] = [];

    for (const tx of posTransactions) {
      if (tx.status === POS_TRANSACTION_STATUS.SUCCESSFUL) {
        successfulTransactions += 1;
        volumeOfSuccessfulTransactions += tx.amount;
      }

      if (tx.status === POS_TRANSACTION_STATUS.FAILED) {
        failedTransactions += 1;
        volumeOfFailedTransactions += tx.amount;
      }

      transactions.push({
        id: tx.id,
        status: tx.status,
        walletId: tx.walletId,
        posTerminalId: tx.posTerminalId,
        amount: tx.amount,
        externalRef: tx.externalRef,
        cardPan: tx.cardPan,
        qrCode: tx.qrCode,
        createdAt: tx.createdAt,
        walletTxRef: tx.walletTxRef,
      });
    }

    return {
      totalTransactions,
      failedTransactions,
      successfulTransactions,
      volumeOfFailedTransactions,
      volumeOfSuccessfulTransactions,
      transactions,
    };
  }

  async listCardsByAccountNumber(params: {
    accountNumber: string;
  }): Promise<UserNfcCardDto[]> {
    const wallet = await this.walletService.getUserAccount(
      params.accountNumber,
    );
    const userCards = await this.nfcCardRepo.findAll({
      where: {
        walletId: wallet.walletId,
      },
    });

    const nfcCards: UserNfcCardDto[] = [];

    for (const card of userCards) {
      nfcCards.push({
        id: card.id,
        organizationId: card.organizationId,
        userId: card.userId,
        walletId: card.walletId,
        pan: card.pan,
        serialNumber: card.serialNumber ?? '',
        issuer: card.issuer ?? '',
        type: card.type ?? '',
        status: card.status,
        scheme: card.scheme ?? '',
      });
    }

    return nfcCards;
  }

  async getCardInfoByPan(cardPan: string): Promise<{
    id: string;
    cardPan: string;
    cardStatus: string;
    serialNumber?: string;
    userId?: string;
    cardWallet: CardWalletDto;
    walletLimit?: TransactionLimitResponse;
    cardLimit?: TransactionLimitResponse;
  }> {
    const card = await this.nfcCardRepo.findOne({
      where: {
        pan: cardPan,
      },
    });

    if (!card) {
      throw new AppInputException('Invalid Card pan');
    }

    const walletId = card.walletId ?? '';

    const wallet = await this.walletService.getUserAccountByWalletId(walletId);

    const {walletLimit, cardLimit} = await this.walletService.getCardOrWalletTransactionLimit({
      cardId: card.id,
      walletId: walletId,
    });

    return {
      id: card.id,
      cardPan: card.pan,
      serialNumber: card.serialNumber,
      cardStatus: card.status,
      userId: card.userId,
      walletLimit,
      cardLimit,
      cardWallet: {
        accountNumber: wallet.accountNumber,
        nubanAccountNumber: wallet.walletProviders[0]?.providerAccountNumber,
        walletId: wallet.walletId,
        organizationId: wallet.organizationId,
        accountName: wallet.accountName,
        balance: Number(wallet.balance),
        ownerId: wallet.ownerId,
      },
    };
  }

  async recordPrintActivity(
    params: RecordPosReceiptPrintActivityDto,
  ): Promise<void> {
    const tx = await this.posTransactionRepo.findByPk(params.posTransactionId);

    if (!tx) {
      throw new AppInputException('Invalid pos transaction ID');
    }

    if (tx.recieptPrint) {
      const receiptData = {
        ...tx.recieptPrint,
      };

      receiptData.prints.push(params);
      tx.recieptPrint = receiptData;
    } else {
      tx.recieptPrint = {
        prints: [params],
      };
    }

    tx.changed('recieptPrint', true);
    await tx.save();
  }
}
