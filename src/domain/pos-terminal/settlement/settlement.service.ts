import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import PosTerminalProfileModel from 'src/core/database/models/pos-profile.model';
import { PosTerminalProfileRepository } from 'src/core/database/repositories/pos-profile.repo';
import { PosSettlementRepository } from 'src/core/database/repositories/pos-settlement.repo';
import { PosSettlementGroupRepository } from 'src/core/database/repositories/pos-settlement-group.repo';
import { PosTerminalRepository } from 'src/core/database/repositories/pos-terminal.repo';
import { PosTransactionRepository } from 'src/core/database/repositories/pos-transactions.repo';
import { AppInputException } from 'src/core/exceptions';
import {
  POS_SETTLEMENT_FREQUENCY,
  POS_SETTLEMENT_TYPE,
  POS_TRANSACTION_SETTLEMENT_STATUS,
  POS_TRANSACTION_STATUS,
} from 'src/core/types/enums/pos.enums';
import { WalletService } from '../../wallet/wallet.service';
import {
  FilterQueryOrder,
  PaginatedResponse,
  PaginatedResponseWithJoins,
  PaginationInput,
} from 'src/core/types/types';
import PosSettlementModel from 'src/core/database/models/pos-settlement.model';
import PosSettlementGroupModel from 'src/core/database/models/pos-settlement-group.model';
import {
  SettlementAccountDetail,
  SettlementGroupVendorsDto,
  SettlementGroupVenorDto,
} from '../dto';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import { PosVendorRepository } from 'src/core/database/repositories/pos-vendor.repo';
import { PosVendorSettlementApprovalRepository } from 'src/core/database/repositories/pos-vendor-settlement-approval.repo';
import PosVendorModel from 'src/core/database/models/pos-vendor.model';
import PosVendorSettlementApprovalModel from 'src/core/database/models/pos-vendor-settlement-approval.model';
import PosTransactionModel from 'src/core/database/models/pos-transactions.model';
import { PayedService } from 'src/domain/wallet/wallet-providers/payed/payed.service';
import { WalletTransactionRepository } from 'src/core/database/repositories/wallet-transaction.repo';
import { Op } from 'sequelize';
import { WalletTransactionStatus } from 'src/core/types/enums';

@Injectable()
export class SettlementService {
  constructor(
    @Inject(APP_REPOSITORIES.POS_PROFILE)
    private readonly posProfileRepo: PosTerminalProfileRepository,
    @Inject(APP_REPOSITORIES.POS_TERMINAL)
    private readonly posTerminalRepo: PosTerminalRepository,
    @Inject(APP_REPOSITORIES.POS_SETTLEMENT)
    private readonly posSettlementRepo: PosSettlementRepository,
    @Inject(APP_REPOSITORIES.POS_SETTLEMENT_GROUP)
    private readonly posSettlementGroupRepo: PosSettlementGroupRepository,
    @Inject(APP_REPOSITORIES.POS_TRANSACTION)
    private readonly posTransactionRepo: PosTransactionRepository,
    private readonly walletService: WalletService,
    @Inject(APP_REPOSITORIES.POS_VENDOR)
    private readonly posVendorRepo: PosVendorRepository,
    @Inject(APP_REPOSITORIES.POS_VENDOR_SETTLEMENT_APPROVAL)
    private readonly posVendorApprovalRepo: PosVendorSettlementApprovalRepository,
    @Inject(APP_REPOSITORIES.WALLET_TRANSACTION)
    private readonly walletTransactionRepo: WalletTransactionRepository,
    private readonly payedService: PayedService,
  ) {}

  async createSettlementGroup(params: {
    posProfileId: string;
    settlementType: POS_SETTLEMENT_TYPE;
  }): Promise<{
    previous: PosSettlementGroupModel | null;
    current: PosSettlementGroupModel;
  }> {
    const posProfile = await this.posProfileRepo.findByPk(params.posProfileId);

    if (!posProfile) {
      throw new AppInputException('Invalid pos profile!!!');
    }

    const prevSettlementGroup = await this.posSettlementGroupRepo.findOne({
      where: {
        isCurrent: true,
        posProfileId: params.posProfileId,
      },
    });

    if (prevSettlementGroup) {
      prevSettlementGroup.set('isCurrent', false);
      await prevSettlementGroup.save();
    }

    const newSettlementGroup = await this.posSettlementGroupRepo.create({
      isCurrent: true,
      isCompleted: false,
      posProfileId: params.posProfileId,
      settlementType: params.settlementType,
      isApproved: params.settlementType === POS_SETTLEMENT_TYPE.AUTOMATIC,
      ownerId: posProfile.ownerId,
    });

    return {
      previous: prevSettlementGroup,
      current: newSettlementGroup,
    };
  }

  async settlePosTransactions(params: {
    settlementFrequency: POS_SETTLEMENT_FREQUENCY;
    settlementPeriod: string;
  }): Promise<void> {
    if (params.settlementFrequency === POS_SETTLEMENT_FREQUENCY.MANUAL) {
      return;
    }
    // step 1: fetch all pos profile with the given settlement frequency
    // TODO: paginate this.
    const profiles = await this.posProfileRepo.findAll({
      where: {
        settlementFrequency: params.settlementFrequency,
      },
    });

    for (const profile of profiles) {
      await this.executeSettlement({
        profile,
        settlementPeriod: params.settlementPeriod,
      });
    }
  }

  async settleManualPostransactions(params: {
    posProfileId?: string;
    settlementGroupId?: string;
    settlementPeriod: string;
    vendorId?: string;
  }): Promise<void> {
    if (!params.posProfileId && !params.settlementGroupId) {
      throw new AppInputException(
        'One of posProfileId or settlementGroupId is required!!!',
      );
    }

    if (params.posProfileId) {
      const profile = await this.posProfileRepo.findOne({
        where: {
          id: params.posProfileId,
        },
      });

      if (!profile) {
        throw new AppInputException('Invalid POS profile!!!');
      }

      if (profile.settlementFrequency !== POS_SETTLEMENT_FREQUENCY.MANUAL) {
        throw new AppInputException(
          'POS profile is set to settle automatically!!!',
        );
      }

      const settlementData = await this.executeSettlement({
        profile,
        settlementPeriod: params.settlementPeriod,
        vendorId: params.vendorId,
      });

      if (!settlementData.settled) {
        throw new AppInputException(settlementData.message);
      }
    } else {
      const settlementGroup = await this.posSettlementGroupRepo.findOne({
        where: {
          id: params.settlementGroupId,
        },
      });

      if (!settlementGroup) {
        throw new AppInputException('Invalid POS profile!!!');
      }

      if (settlementGroup.settlementType !== POS_SETTLEMENT_TYPE.MANUAL) {
        throw new AppInputException(
          'POS settlement Group is set to settle automatically!!!',
        );
      }

      const profile = await this.posProfileRepo.findOne({
        where: {
          id: settlementGroup.posProfileId,
        },
      });

      if (!profile) {
        throw new AppInputException('Invalid POS profile!!!');
      }

      const settlementData = await this.executeSettlement({
        profile,
        settlementGroupId: settlementGroup.id,
        settlementPeriod: params.settlementPeriod,
        vendorId: params.vendorId,
      });

      if (!settlementData.settled) {
        throw new AppInputException(settlementData.message);
      }
    }
  }

  async retryPosSettlement(params: { settlementId: string }): Promise<void> {
    const settlementModel = await this.posSettlementRepo.findOne({
      where: {
        id: params.settlementId,
      },
    });

    if (!settlementModel) {
      throw new AppInputException('Invalid settlement ID');
    }

    if (settlementModel.status === POS_TRANSACTION_SETTLEMENT_STATUS.SETTLED) {
      throw new AppInputException('settlement completed!!!');
    }

    const settlementGroup = await this.posSettlementGroupRepo.findOne({
      where: {
        id: settlementModel.settlementGroupId,
      },
    });

    if (!settlementGroup) {
      throw new AppInputException('Invalid settlement group');
    }

    const profile = await this.posProfileRepo.findOne({
      where: {
        id: settlementGroup.posProfileId,
      },
    });

    if (!profile) {
      throw new AppInputException('Invalid POS profile');
    }

    const posTerminal = await this.posTerminalRepo.findOne({
      where: {
        terminalId: settlementModel.terminalId,
      },
    });

    if (!posTerminal) {
      throw new AppInputException('Invalid POS terminal');
    }

    if (!posTerminal.accountNumber) {
      throw new AppInputException('Terminal not linked to a wallet');
    }

    const wallet = await this.walletService.getUserAccount(
      posTerminal.accountNumber,
    );

    const settlementAccount = <SettlementAccountDetail>(
      profile.dataValues.settlementAccount
    );

    const settlementStatus = await this.settlementTransfer({
      fromWalletId: wallet.walletId,
      accountDetail: settlementAccount,
      amount: settlementModel.amount,
      terminalId: settlementModel.terminalId,
      metaData: {
        settlementGroupId: settlementModel.settlementGroupId,
        posProfileId: profile.id,
        settlementId: settlementModel.id,
        vendorId: settlementModel.vendorId
          ? settlementModel.vendorId
          : undefined,
      },
    });

    settlementModel.status = settlementStatus;

    // if (transfered) {
    //   settlementModel.status = POS_TRANSACTION_SETTLEMENT_STATUS.SETTLED;
    // } else {
    //   settlementModel.status = POS_TRANSACTION_SETTLEMENT_STATUS.FAILED;
    // }

    await settlementModel.save();
  }

  async listSettlements(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<PosSettlementModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.posSettlementRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.posSettlementRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async listSettlementGroups(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<PosSettlementGroupModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.posSettlementGroupRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.posSettlementGroupRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async listUserSettlements(params: {
    ownerId: string;
    pagination?: PaginationInput;
  }): Promise<PaginatedResponse<PosSettlementModel>> {
    return this.posSettlementRepo.fetchPaginatedData({
      pagination: {
        pageNumber: params.pagination?.pageNumber ?? 1,
        pageSize: params.pagination?.pageSize ?? 100,
        order: params.pagination?.order ?? FilterQueryOrder.OLDEST_FIRST,
        filter: params.pagination?.filter
          ? {
              $and: [
                {
                  ownerId: params.ownerId,
                },
                params.pagination?.filter,
              ],
            }
          : {
              ownerId: params.ownerId,
            },
      },
    });
  }

  async approveSettlement(params: {
    settlementGroupId: string;
    approverId: string;
  }): Promise<void> {
    const settlementGroup = await this.posSettlementGroupRepo.findOne({
      where: {
        id: params.settlementGroupId,
      },
    });

    if (!settlementGroup) {
      throw new AppInputException('Invalid settlement group!!!');
    }

    if (settlementGroup.settlementType !== POS_SETTLEMENT_TYPE.MANUAL) {
      throw new AppInputException(
        'Only manual settlement group can be approved!!!',
      );
    }

    if (settlementGroup.isApproved) {
      throw new AppInputException('settlement group already approved!!!');
    }

    await this.createSettlementGroup({
      posProfileId: settlementGroup.posProfileId,
      settlementType: settlementGroup.settlementType,
    });

    settlementGroup.isApproved = true;
    settlementGroup.approvedBy = params.approverId;

    await settlementGroup.save();

    // NOTES:
    // 1. isApproved, that is, approving a settlement now means: Marking current settlement Group as been saturated and then creating a new settlement group to be used as current
    // 2. isCompleted now means: All the all transactions inside the settlement group have been settled

    // this.settleManualPostransactions({
    //   posProfileId: settlementGroup.posProfileId,
    //   settlementPeriod: '',
    // }).then();
  }

  async approveAndSettlementTransactionsForVendor(params: {
    settlementGroupId: string;
    vendorId: string;
    approverId: string;
  }): Promise<void> {
    const settlementGroup = await this.posSettlementGroupRepo.findOne({
      where: {
        id: params.settlementGroupId,
      },
    });

    if (!settlementGroup) {
      throw new AppInputException('Invalid settlement group!!!');
    }

    if (settlementGroup.settlementType !== POS_SETTLEMENT_TYPE.MANUAL) {
      throw new AppInputException(
        'Only manual settlement group can be approved!!!',
      );
    }

    if (!settlementGroup.isApproved) {
      throw new AppInputException('Settlement group must first be approved!!!');
    }

    let vendorApproval = await this.posVendorApprovalRepo.findOne({
      where: {
        vendorId: params.vendorId,
        settlementGroupId: settlementGroup.id,
      },
    });

    if (!vendorApproval) {
      // throw new AppInputException('Vendor does not have approval record!!!');
      vendorApproval = await this.posVendorApprovalRepo.create({
        vendorId: params.vendorId,
        settlementGroupId: params.settlementGroupId,
        approvedBy: params.approverId,
      });
    }

    if (vendorApproval.isApproved) {
      throw new AppInputException('Vendor record already approved!!!');
    }

    vendorApproval.isApproved = true;
    await vendorApproval.save();

    await this.settleManualPostransactions({
      // posProfileId: settlementGroup.posProfileId,
      settlementGroupId: settlementGroup.id,
      settlementPeriod: '',
      vendorId: params.vendorId,
    });
  }

  async createSettlementVendor(params: {
    posProfileId: string;
    vendorName: string;
    settlementAccount: SettlementAccountDetail;
    description?: string;
  }): Promise<PosVendorModel> {
    const posProfile = await this.posProfileRepo.findByPk(params.posProfileId);

    if (!posProfile) {
      throw new AppInputException('Invalid POS profile ID');
    }

    if (!params.settlementAccount.external) {
      throw new AppInputException(
        'External Account details is required for a vendor',
      );
    }

    const vendor = await this.posVendorRepo.create({
      posProfileId: posProfile.id,
      name: params.vendorName,
      description: params.description,
      settlementAccount: params.settlementAccount,
    });

    return vendor;
  }

  async listVendors(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<PosVendorModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.posVendorRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return this.posVendorRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async listVendorsBySettlementGroup(params: {
    settlementGroupId: string;
  }): Promise<SettlementGroupVendorsDto> {
    const pageSize = 1000;
    const pageNumber = 1;
    let transactionModels: {
      data: PosTransactionModel;
      includes?: any;
    }[] = [];
    const vendorMap = new Map<string, SettlementGroupVenorDto>();
    const settlementGroupAggregate = {
      count: 0,
      amount: 0,
    };

    do {
      const transactions = await this.posTransactionRepo
        .query({
          pageNumber,
          pageSize,
          order: FilterQueryOrder.OLDEST_FIRST,
          filter: {
            settlementGroupId: params.settlementGroupId,
          },
        })
        .join({
          filter: {},
          joins: {
            vendor: {
              include: true,
            },
          },
        })
        .execute();

      transactionModels = transactions.list;

      for (const txModel of transactionModels) {
        if (
          txModel.data.vendorId &&
          txModel.includes &&
          txModel.includes['posVendors']
        ) {
          const vendorData = vendorMap.get(txModel.data.vendorId);
          const vendorModel = txModel.includes['posVendors'];

          if (vendorData) {
            vendorData.aggregate.amount += txModel.data.amount;
            vendorData.aggregate.count += 1;
          } else {
            const settlement = await this.posSettlementRepo.findOne({
              where: {
                settlementGroupId: txModel.data.settlementGroupId,
                vendorId: txModel.data.vendorId,
              },
            });
            vendorMap.set(txModel.data.vendorId, {
              vendorName: vendorModel.name,
              vendorId: vendorModel.id,
              settlementGroupId: txModel.data.settlementGroupId,
              aggregate: {
                count: 1,
                amount: txModel.data.amount,
              },
              settlementStatus: settlement ? settlement.status : '',
            });
          }
        }

        settlementGroupAggregate.count += 1;
        settlementGroupAggregate.amount += txModel.data.amount;
      }
    } while (transactionModels.length === pageSize);

    const vendors: SettlementGroupVenorDto[] = [];

    for (const vendor of vendorMap.values()) {
      vendors.push(vendor);
    }

    return {
      aggregate: settlementGroupAggregate,
      vendors,
    };
  }

  async listVendorApprovalRecords(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<PosVendorSettlementApprovalModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.posVendorApprovalRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return this.posVendorApprovalRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  private async settlementTransfer(params: {
    amount: number;
    fromWalletId: string;
    accountDetail: SettlementAccountDetail;
    terminalId: string;
    metaData: {
      settlementGroupId: string;
      vendorId?: string;
      posProfileId: string;
      settlementId: string;
    };
  }): Promise<POS_TRANSACTION_SETTLEMENT_STATUS> {
    let posSettlementTag = '';
    if (params.metaData.vendorId) {
      posSettlementTag = `${params.metaData.posProfileId}_${params.metaData.settlementGroupId}_${params.metaData.settlementId}_${params.metaData.vendorId}`;
    } else {
      posSettlementTag = `${params.metaData.posProfileId}_${params.metaData.settlementGroupId}_${params.metaData.settlementId}`;
    }

    if (params.accountDetail.walletId) {
      const fromWallet = await this.walletService.getUserAccountByWalletId(
        params.fromWalletId,
      );
      const toWallet = await this.walletService.getUserAccountByWalletId(
        params.accountDetail.walletId,
      );

      const resp = await this.walletService.walletToWalletTransfer({
        toAccountNumber: toWallet.accountNumber,
        fromAccountNumber: fromWallet.accountNumber,
        amount: params.amount,
        memo: `Settlement for terminal ${params.terminalId}`,
        ownerId: fromWallet.ownerId,
        organizationId: fromWallet.organizationId,
        posSettlementTag,
      });

      if (resp.successful) {
        return POS_TRANSACTION_SETTLEMENT_STATUS.PROCESSING;
      } else {
        return POS_TRANSACTION_SETTLEMENT_STATUS.FAILED;
      }
    } else if (params.accountDetail.external) {
      const fromWallet = await this.walletService.getUserAccountByWalletId(
        params.fromWalletId,
      );

      try {
        const resp = await this.payedService.initiateExternalBankTransfer({
          accountName: params.accountDetail.external.accountName,
          toExternalAccountNumber: params.accountDetail.external.accountNumber,
          fromWalletAccountNumber: fromWallet.accountNumber,
          memo: `Settlement for ${params.terminalId}`,
          bankCode: params.accountDetail.external.bankCode,
          bankName: params.accountDetail.external.bankName,
          amount: params.amount,
          organizationId: fromWallet.organizationId,
          posSettlementTag,
        });
        console.log(resp);

        return POS_TRANSACTION_SETTLEMENT_STATUS.PROCESSING;
      } catch (e) {
        console.log(e);
        return POS_TRANSACTION_SETTLEMENT_STATUS.FAILED;
      }
    } else {
      throw new AppInputException('Unable to execute settlement transfer');
    }
  }

  private async executeSettlement(params: {
    profile: PosTerminalProfileModel;
    settlementGroupId?: string;
    settlementPeriod: string;
    vendorId?: string;
  }): Promise<{
    settled: boolean;
    message: string;
  }> {
    try {
      let settlementGroup: PosSettlementGroupModel | null = null;

      if (params.settlementGroupId) {
        settlementGroup = await this.posSettlementGroupRepo.findOne({
          where: {
            id: params.settlementGroupId,
          },
        });
      } else {
        // get current settlement group
        settlementGroup = await this.posSettlementGroupRepo.findOne({
          where: {
            posProfileId: params.profile.dataValues.id,
            isCurrent: true,
          },
        });
      }

      if (!settlementGroup) {
        throw new AppInputException('Invalid settlement group!!!');
      }

      // fetch all successful and verified pos transactions
      const filterJson: any = {
        settlementGroupId: settlementGroup.id,
        status: POS_TRANSACTION_STATUS.SUCCESSFUL,
        transactionVerified: true,
      };
      let vendor: PosVendorModel | null = null;
      let vendorSettlementApproval: PosVendorSettlementApprovalModel | null =
        null;

      if (params.vendorId) {
        vendor = await this.posVendorRepo.findByPk(params.vendorId);

        if (!vendor) {
          return {
            settled: false,
            message: 'Invalid vendor Id!!!',
          };
          // throw new AppInputException('Invalid vendor Id!!!');
        }

        vendorSettlementApproval = await this.posVendorApprovalRepo.findOne({
          where: {
            vendorId: vendor.id,
            settlementGroupId: settlementGroup.id,
          },
        });

        if (!vendorSettlementApproval) {
          return {
            settled: false,
            message: 'This vendor does not have approval record!!!',
          };
          // throw new AppInputException(
          //   'This vendor does not have approval record!!!',
          // );
        }

        if (!vendorSettlementApproval.isApproved) {
          return {
            settled: false,
            message: 'Vendor Pos Transactions not approved!!!',
          };
        }

        filterJson.vendorId = params.vendorId;
      }
      const transactions = await this.posTransactionRepo.findAll({
        where: filterJson,
      });

      if (!transactions.length) {
        return {
          settled: true,
          message: 'Transactions settled',
        };
      }

      // if settlement group is not given, create new current settlement group.
      if (!params.settlementGroupId) {
        const resp = await this.createSettlementGroup({
          posProfileId: params.profile.dataValues.id,
          settlementType: settlementGroup.settlementType,
        });

        if (!resp.previous) {
          throw new AppInputException(
            'could not retriev previous settlement group!!!',
          );
        }

        settlementGroup = resp.previous;
      }

      let settlementAccount = <SettlementAccountDetail>(
        params.profile.dataValues.settlementAccount
      );

      if (vendor) {
        settlementAccount = <SettlementAccountDetail>(
          vendor.dataValues.settlementAccount
        );
      }

      const settlementMap = new Map<
        string,
        {
          settlement: {
            settlementGroupId: string;
            period: string;
            amount: number;
            transactionsCount: number;
            ownerId: string;
            terminalId: string;
            vendorId?: string;
          };
          walletId: string;
        }
      >();

      for (const tx of transactions) {
        const walletId = tx.dataValues.walletId;
        let settlementData = settlementMap.get(tx.posTerminalId);

        if (!settlementData) {
          settlementMap.set(tx.posTerminalId, {
            settlement: {
              settlementGroupId: settlementGroup.id,
              period: params.settlementPeriod,
              amount: 0,
              transactionsCount: 0,
              ownerId: params.profile.ownerId,
              terminalId: tx.posTerminalId,
              vendorId: vendor ? vendor.id : undefined,
            },
            walletId, // POS wallet ID
          });

          settlementData = settlementMap.get(tx.posTerminalId);

          if (!settlementData) {
            continue;
          }
        }

        settlementData.settlement.amount += tx.amount;
        settlementData.settlement.transactionsCount += 1;
      }

      for await (const [terminalId, settlementData] of settlementMap) {
        try {
          const settlementModel = await this.posSettlementRepo.create(
            settlementData.settlement,
          );
          const transferStatus = await this.settlementTransfer({
            fromWalletId: settlementData.walletId,
            accountDetail: settlementAccount,
            amount: settlementData.settlement.amount,
            terminalId: terminalId,
            metaData: {
              settlementGroupId: settlementData.settlement.settlementGroupId,
              posProfileId: params.profile.id,
              settlementId: settlementModel.id,
              vendorId: vendor ? vendor.id : undefined,
            },
          });

          // if (transfered) {
          //   settlementModel.status = POS_TRANSACTION_SETTLEMENT_STATUS.SETTLED;
          // } else {
          //   settlementModel.status = POS_TRANSACTION_SETTLEMENT_STATUS.FAILED;
          //   shouldRetry = true;
          // }
          settlementModel.status = transferStatus;
          await settlementModel.save();
        } catch (e) {
          console.log(`Failed to create settlement for ${terminalId}`, e);
          throw new AppInputException('Unable to create settlement');
        }
      }

      // if (!shouldRetry) {
      //   if (vendorSettlementApproval) {
      //     // Use the settlement Group ID and vendor Id to fetch the vendor approval table so you can mark as completed
      //     vendorSettlementApproval.isCompleted = true;
      //     await vendorSettlementApproval.save();

      //     // TODO: find a way to check that all transactions under this settlement group is completed
      //   } else {
      //     settlementGroup.isCompleted = true;
      //     await settlementGroup.save();
      //   }
      // }

      return {
        settled: true,
        message: 'Transactions settled',
      };
    } catch (e) {
      console.log(e);

      return {
        settled: false,
        message: e.message,
      };
    }
  }

  async settlementJobHandler(): Promise<void> {
    const settlements = await this.posSettlementRepo.findAll({
      where: {
        status: POS_TRANSACTION_SETTLEMENT_STATUS.PROCESSING,
      },
      limit: 100,
    });

    for (const settlement of settlements) {
      let tag = '';
      if (settlement.vendorId) {
        tag = `%_${settlement.settlementGroupId}_${settlement.id}_${settlement.vendorId}`;
      } else {
        tag = `%_${settlement.settlementGroupId}_${settlement.id}`;
      }

      const walletTransaction = await this.walletTransactionRepo.findOne({
        where: {
          posSettlementTag: {
            [Op.like]: tag,
          },
        },
        order: [['createdAt', 'DESC']],
      });

      if (walletTransaction) {
        if (walletTransaction.status === WalletTransactionStatus.SUCCESSFUL) {
          settlement.status = POS_TRANSACTION_SETTLEMENT_STATUS.SETTLED;
          await settlement.save();

          if (settlement.vendorId) {
            const vendorSettlementApproval =
              await this.posVendorApprovalRepo.findOne({
                where: {
                  vendorId: settlement.vendorId,
                  settlementGroupId: settlement.settlementGroupId,
                },
              });

            if (vendorSettlementApproval) {
              vendorSettlementApproval.isCompleted = true;
              await vendorSettlementApproval.save();
            }
          }

          const unSettledSettlement = await this.posSettlementRepo.findOne({
            where: {
              settlementGroupId: settlement.settlementGroupId,
              [Op.or]: [
                {
                  status: POS_TRANSACTION_SETTLEMENT_STATUS.PROCESSING,
                },
                {
                  status: POS_TRANSACTION_SETTLEMENT_STATUS.FAILED,
                },
                {
                  status: POS_TRANSACTION_SETTLEMENT_STATUS.PENDING,
                },
              ],
            },
          });

          if (!unSettledSettlement) {
            const settlementGroup = await this.posSettlementGroupRepo.findByPk(
              settlement.settlementGroupId,
            );

            if (settlementGroup) {
              settlementGroup.isCompleted = true;
              await settlementGroup.save();
            }
          }
        } else if (
          walletTransaction.status === WalletTransactionStatus.FAILED
        ) {
          settlement.status = POS_TRANSACTION_SETTLEMENT_STATUS.FAILED;
          await settlement.save();
        }
      }
    }
  }
}
