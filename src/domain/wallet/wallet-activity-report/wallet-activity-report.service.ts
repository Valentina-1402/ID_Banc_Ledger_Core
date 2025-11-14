/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable } from '@nestjs/common';
import { Op, Sequelize } from 'sequelize';
import { APP_REPOSITORIES } from '../../../core/constants';
import WalletActivityModel from '../../../core/database/models/wallet-activity.model';
import WalletEventLogModel from '../../../core/database/models/wallet-event-log.model';
import WalletReportSummaryModel from '../../../core/database/models/wallet-report-summary.model';
import { sequelizeFactory } from '../../../core/database/util';
import { AppException, AppInputException } from '../../../core/exceptions';
import { WalletActivityRepository } from 'src/core/database/repositories/wallet-activity/wallet-activity.repo';
import { WalletEventLogRepository } from 'src/core/database/repositories/wallet-activity/wallet-event-log.repo';
import { WalletReportSummaryRepository } from 'src/core/database/repositories/wallet-activity/wallet-report-summary.repo';
import {
  ActivitySummary,
  WalletEventLogSnapshot,
} from '../../../core/types/models/wallet.representation';
import {
  WalletActivityPaginationQueryDto,
  WalletReportSummaryPaginationQueryDto,
} from '../../../core/utils/paginator/query-dto';
import { v4 as uuidv4 } from 'uuid';
// import { WorkbookUtility } from 'src/domain/utility/export/workbook.utility';
import { ExportUtility } from 'src/domain/utility/export';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { AccountStatementDto } from '../dto/wallet.dto';
import { cwd } from 'process';
import * as fs from 'fs';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { EmployeeAppService } from 'src/apps/employee/employee.service';

@Injectable()
export class WalletActivityReportService {
  private sequelize: Sequelize = sequelizeFactory();

  constructor(
    @Inject(APP_REPOSITORIES.WALLET_EVENT_LOG)
    private readonly walletEventRepo: WalletEventLogRepository,
    @Inject(APP_REPOSITORIES.WALLET_ACTIVITY)
    private readonly walletActivityRepo: WalletActivityRepository,
    @Inject(APP_REPOSITORIES.WALLET_REPORT_SUMMARY)
    private readonly walletReportSummaryRepo: WalletReportSummaryRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    private readonly workbookService: ExportUtility,
    private eventEmitter: EventEmitter2,
    private readonly employeeAppService: EmployeeAppService,
  ) {
    // console.log('SETTING TIMEOUT HERE');
    // setTimeout(() => {
    //   console.log('SENDING OUT EVENT ....');
    //   this.emitWalletToWalletEvent({
    //     amount: 20,
    //     narration: 'Test Event with no Transaction',
    //     transactionId: 'some good ID',
    //     reference: 'Ref-123',
    //     toAccount: {
    //       internalAccountId: '123456789',
    //       name: 'Little - Fake Name',
    //       balance: 100,
    //       organizationId: 'Test OrgId',
    //       ownerId: 'Fake OwnerId',
    //       walletId: 'Fake Wallet ID',
    //     },
    //     fromAccount: {
    //       internalAccountId: '9876543210',
    //       name: 'Little - Another Fake Name',
    //       balance: 100,
    //       organizationId: 'OrgId',
    //       ownerId: 'Another fake user',
    //       walletId: 'Fake Wallet ID',
    //     },
    //   });
    // }, 30000);
  }

  emitWalletToWalletEvent(params: {
    amount: number;
    narration: string;
    transactionId: string;
    reference: string;
    toAccount: {
      internalAccountId: string;
      name: string;
      balance: number;
      organizationId: string;
      ownerId: string;
      walletId: string;
    };
    fromAccount: {
      internalAccountId: string;
      name: string;
      balance: number;
      organizationId: string;
      ownerId: string;
      walletId: string;
    };
  }) {
    this.recordWalletToWalletEvent(params).then();

    // params.toAccount.name.includes('Little -')
    if (this.isLittleWallet(params.toAccount.name)) {
      this.eventEmitter.emit('little.wallet.transaction', {
        type: 'credit',
        txRef: params.transactionId,
        organizationId: params.toAccount.organizationId,
        userId: params.toAccount.ownerId,
        walletId: params.toAccount.walletId,
        amount: params.amount,
        fromAccount: params.fromAccount,
        narration: params.narration,
      });
    }

    // params.fromAccount.name.includes('Little -')

    if (
      this.isLittleWallet(params.fromAccount.name) &&
      params.narration.toLowerCase() != 'Service Charge'.toLowerCase()
    ) {
      this.eventEmitter.emit('little.wallet.transaction', {
        type: 'debit',
        txRef: params.transactionId,
        organizationId: params.fromAccount.organizationId,
        userId: params.fromAccount.ownerId,
        walletId: params.fromAccount.walletId,
        amount: params.amount,
        narration: params.narration,
      });
    }

    if (this.isEmployeeWallet(params.toAccount.name)) {
      this.eventEmitter.emit('employee.wallet.transaction', {
        type: 'credit',
        txRef: params.transactionId,
        organizationId: params.toAccount.organizationId,
        userId: params.toAccount.ownerId,
        walletId: params.toAccount.walletId,
        amount: params.amount,
        reference: params.reference,
        fromAccount: params.fromAccount,
      });
    }

    if (
      params.fromAccount.name.includes('Wagestack -') &&
      params.narration.toLowerCase() != 'Service Charge'.toLowerCase()
    ) {
      this.eventEmitter.emit('employee.wallet.transaction', {
        type: 'debit',
        txRef: params.transactionId,
        organizationId: params.fromAccount.organizationId,
        userId: params.fromAccount.ownerId,
        walletId: params.fromAccount.walletId,
        amount: params.amount,
        reference: params.reference,
      });
    }

    if (this.isRevstackWallet(params.toAccount.name)) {
      this.eventEmitter.emit('revstack.wallet.transaction', {
        type: 'credit',
        txRef: params.transactionId,
        organizationId: params.toAccount.organizationId,
        userId: params.toAccount.ownerId,
        walletId: params.toAccount.walletId,
        amount: params.amount,
        fromAccount: params.fromAccount,
        narration: params.narration,
        balance: params.toAccount.balance,
      });
    }

    if (
      this.isRevstackWallet(params.fromAccount.name) &&
      params.narration.toLowerCase() != 'Service Charge'.toLowerCase()
    ) {
      this.eventEmitter.emit('revstack.wallet.transaction', {
        type: 'debit',
        txRef: params.transactionId,
        organizationId: params.fromAccount.organizationId,
        userId: params.fromAccount.ownerId,
        walletId: params.fromAccount.walletId,
        amount: params.amount,
        narration: params.narration,
        balance: params.fromAccount.balance,
        toAccountName: params.toAccount.name,
      });
    }

    if (this.isSchoolableWallet(params.toAccount.name)) {
      this.eventEmitter.emit('schoolable.wallet.transaction', {
        type: 'credit',
        txRef: params.transactionId,
        walletId: params.toAccount.walletId,
        amount: params.amount,
        narration: params.narration,
      });
    }

    if (this.isSchoolableWallet(params.fromAccount.name) &&
      params.narration.toLowerCase() != 'Service Charge'.toLowerCase()) {
      this.eventEmitter.emit('schoolable.wallet.transaction', {
        type: 'debit',
        txRef: params.transactionId,
        walletId: params.toAccount.walletId,
        amount: params.amount,
        narration: params.narration,
      });
    }

    this.eventEmitter.emit('wallet.overdraft.repay', {
      walletId: params.toAccount.walletId,
    });
  }

  emitWalletToBankEvent(params: {
    transactionId: string;
    reference: string;
    amount: number;
    narration: string;
    bankAccount: {
      accountName: string;
      accountNumber: string;
      bankName: string;
      bankCode: string;
    };
    fromAccount: {
      internalAccountId: string;
      name: string;
      balance: number;
      organizationId: string;
      ownerId: string;
      walletId: string;
    };
  }) {
    this.recordWalletToBankEvent(params).then();
    // params.fromAccount.name.includes('Little -')
    if (
      this.isLittleWallet(params.fromAccount.name) &&
      params.narration.toLowerCase() != 'Service Charge'.toLowerCase()
    ) {
      this.eventEmitter.emit('little.wallet.transaction', {
        type: 'debit',
        txRef: params.transactionId,
        organizationId: params.fromAccount.organizationId,
        userId: params.fromAccount.ownerId,
        walletId: params.fromAccount.walletId,
        amount: params.amount,
        narration: params.narration,
      });
    }

    if (params.fromAccount.name.includes('Wagestack -')) {
      this.eventEmitter.emit('employee.wallet.transaction', {
        type: 'debit',
        txRef: params.transactionId,
        organizationId: params.fromAccount.organizationId,
        userId: params.fromAccount.ownerId,
        walletId: params.fromAccount.walletId,
        amount: params.amount,
        reference: params.reference,
      });
    }

    if (
      this.isRevstackWallet(params.fromAccount.name) &&
      params.narration.toLowerCase() != 'Service Charge'.toLowerCase()
    ) {
      this.eventEmitter.emit('revstack.wallet.transaction', {
        type: 'debit',
        txRef: params.transactionId,
        organizationId: params.fromAccount.organizationId,
        userId: params.fromAccount.ownerId,
        walletId: params.fromAccount.walletId,
        amount: params.amount,
        narration: params.narration,
        balance: params.fromAccount.balance,
        toAccountName: params.bankAccount.accountName,
      });
    }

    if (this.isSchoolableWallet(params.fromAccount.name)) {
      this.eventEmitter.emit('schoolable.wallet.transaction', {
        type: 'debit',
        txRef: params.transactionId,
        walletId: params.fromAccount.walletId,
      });
    }
  }

  emitBankToWalletEvent(params: {
    amount: number;
    narration: string;
    transactionId: string;
    reference: string;
    toAccount: {
      internalAccountId: string;
      name: string;
      balance: number;
      organizationId: string;
      ownerId: string;
      walletId: string;
    };
    fromAccount?: any;
  }) {
    // this.eventEmitter.emit('wallet.funded', params);
    this.recordBankToWalletEvent(params).then();

    if (this.isEmployeeWallet(params.toAccount.name)) {
      const payload: any = {
        type: 'credit',
        txRef: params.transactionId,
        organizationId: params.toAccount.organizationId,
        userId: params.toAccount.ownerId,
        walletId: params.toAccount.walletId,
        amount: params.amount,
        reference: params.reference,
      };
      this.employeeAppService.webHook(payload).then((e) => {
        console.log(e);
      });
      // this.eventEmitter.emit('employee.wallet.transaction', payload);
    }

    // params.toAccount.name.includes('Little -')
    if (this.isLittleWallet(params.toAccount.name)) {
      this.eventEmitter.emit('little.wallet.transaction', {
        type: 'credit',
        txRef: params.transactionId,
        organizationId: params.toAccount.organizationId,
        userId: params.toAccount.ownerId,
        walletId: params.toAccount.walletId,
        amount: params.amount,
        fromAccount: params.fromAccount,
        narration: params.narration,
      });
    }

    if (this.isRevstackWallet(params.toAccount.name)) {
      this.eventEmitter.emit('revstack.wallet.transaction', {
        type: 'credit',
        txRef: params.transactionId,
        organizationId: params.toAccount.organizationId,
        userId: params.toAccount.ownerId,
        walletId: params.toAccount.walletId,
        amount: params.amount,
        fromAccount: params.fromAccount,
        narration: params.narration,
        balance: params.toAccount.balance,
      });
    }

    if (this.isSchoolableWallet(params.toAccount.name)) {
      this.eventEmitter.emit('schoolable.wallet.transaction', {
        type: 'credit',
        txRef: params.transactionId,
        walletId: params.toAccount.walletId,
        amount: params.amount,
        narration: params.narration,
      });
    }

    this.eventEmitter.emit('wallet.overdraft.repay', {
      walletId: params.toAccount.walletId,
    });
  }

  emitPeripheralEvent(params: {
    description?: string;
    name: string;
    internalAccountId: string;
    organizationId: string;
    accountName: string;
    balance?: number;
  }) {
    // this.eventEmitter.emit('wallet.peripheral.event', params);
    this.recordPeripheralEvent(params).then();
  }

  // emitPayedInflowEvent(params: {
  //   accountNumber: string;
  //   amount: number;
  //   type: 'inflow' | 'outflow';
  //   reference: string;
  //   status: string;
  //   payload: any;
  // }) {
  //   if (params.status == 'success') {
  //   }
  // }

  // @OnEvent('wallet.transfer')
  async recordWalletToWalletEvent(params: {
    amount: number;
    narration: string;
    transactionId: string;
    reference: string;
    toAccount: {
      internalAccountId: string;
      name: string;
      balance: number;
      organizationId: string;
    };
    fromAccount: {
      internalAccountId: string;
      name: string;
      balance: number;
      organizationId: string;
    };
  }) {
    const event: WalletEventLogSnapshot = {
      name: 'wallet_transfer',
      transactions: [
        {
          internalAccountId: params.toAccount.internalAccountId,
          amount: params.amount,
          narration: `CREDIT: ${params.narration}`,
          type: 'wallet_to_wallet',
          crdr: 'cr',
          balance: params.toAccount.balance,
          recipientInfo: {
            ...params.fromAccount,
            balance: undefined,
          },
          organizationId: params.toAccount.organizationId,
          transactionId: params.transactionId,
          metaInfo: {
            reference: params.reference,
          },
        },
        {
          internalAccountId: params.fromAccount.internalAccountId,
          amount: params.amount,
          narration: `DEBIT: ${params.narration}`,
          type: 'wallet_to_wallet',
          crdr: 'dr',
          balance: params.fromAccount.balance,
          recipientInfo: {
            ...params.toAccount,
            balance: undefined,
          },
          organizationId: params.fromAccount.organizationId,
          transactionId: params.transactionId,
          metaInfo: {
            reference: params.reference,
          },
        },
      ],
    };

    await this.walletEventRepo.create({
      eventName: 'wallet_transfer',
      type: 'transaction',
      payload: event,
    });
  }

  // @OnEvent('wallet.external.transfer')
  async recordWalletToBankEvent(params: {
    amount: number;
    narration: string;
    transactionId: string;
    reference: string;
    bankAccount: {
      accountName: string;
      accountNumber: string;
      bankName: string;
      bankCode: string;
    };
    fromAccount: {
      internalAccountId: string;
      name: string;
      balance: number;
      organizationId: string;
    };
  }): Promise<void> {
    const event: WalletEventLogSnapshot = {
      name: 'wallet_to_bank_transfer',
      transactions: [
        {
          internalAccountId: params.fromAccount.internalAccountId,
          amount: params.amount,
          narration: `DEBIT: ${params.narration}`,
          type: 'wallet_to_bank',
          crdr: 'dr',
          balance: params.fromAccount.balance,
          recipientInfo: {
            to: params.bankAccount,
            from: params.fromAccount,
          },
          organizationId: params.fromAccount.organizationId,
          transactionId: params.transactionId,
          metaInfo: {
            reference: params.reference,
          },
        },
      ],
    };

    await this.walletEventRepo.create({
      eventName: 'wallet_to_bank',
      type: 'transaction',
      payload: event,
    });
  }

  // @OnEvent('wallet.funded')
  async recordBankToWalletEvent(params: {
    amount: number;
    narration: string;
    transactionId: string;
    reference: string;
    toAccount: {
      internalAccountId: string;
      name: string;
      balance: number;
      organizationId: string;
    };
    fromAccount?: any;
  }) {
    const event: WalletEventLogSnapshot = {
      name: 'wallet_transfer',
      transactions: [
        {
          internalAccountId: params.toAccount.internalAccountId,
          amount: params.amount,
          narration: `CREDIT: ${params.narration}`,
          type: 'bank_to_wallet',
          crdr: 'cr',
          balance: params.toAccount.balance,
          recipientInfo: {
            to: params.toAccount,
            from: params.fromAccount,
          },
          organizationId: params.toAccount.organizationId,
          transactionId: params.transactionId,
          metaInfo: {
            reference: params.reference,
          },
        },
      ],
      metaData: params.fromAccount,
    };

    await this.walletEventRepo.create({
      eventName: 'wallet_funded',
      type: 'transaction',
      payload: event,
    });
  }

  // @OnEvent('wallet.peripheral.event')
  async recordPeripheralEvent(params: {
    description?: string;
    name: string;
    internalAccountId: string;
    accountName: string;
    organizationId: string;
    balance?: number;
  }) {
    const event: WalletEventLogSnapshot = {
      name: params.name,
      transactions: [],
      metaData: {
        description: params.description,
        internalAccountId: params.internalAccountId,
        accountName: params.accountName,
        organizationId: params.organizationId,
        balance: params.balance,
      },
    };

    await this.walletEventRepo.create({
      eventName: params.name,
      type: 'peripheral',
      payload: event,
    });
  }

  async processEvents(params: {
    pageNumber: number;
    pageLimit: number;
  }): Promise<void> {
    try {
      await this.sequelize.transaction(async (dbTransaction) => {
        const events = await this.walletEventRepo.findAll({
          where: {
            isTreated: false,
          },
          limit: params.pageLimit,
          offset: (params.pageNumber - 1) * params.pageLimit,
          order: [['createdAt', 'ASC']],
          transaction: dbTransaction,
        });

        let activityMap = new Map<string, ActivitySummary>();
        const eventIds: string[] = [];

        for (const evt of events) {
          if (evt.type === 'transaction') {
            activityMap = this.processTransactionEvent(evt, activityMap);
          } else {
            // process peripheral event
            activityMap = this.processPeripheralEvent(evt, activityMap);
          }

          eventIds.push(evt.id);
        }

        for (const [key, activitySum] of activityMap.entries()) {
          const { date, organizationId } = this.decomposeKey(key);
          let summary = await this.walletReportSummaryRepo.findOne({
            where: {
              reportDate: date,
              organizationId,
            },
            transaction: dbTransaction,
          });

          const orgWalletCount = (
            await this.getWalletData({
              organizationId,
            })
          ).walletCount;

          if (!summary) {
            const prevReport = await this.walletReportSummaryRepo.findOne({
              where: {
                reportDate: this.previousDay(date),
                organizationId,
              },
              transaction: dbTransaction,
            });
            summary = await this.walletReportSummaryRepo.create(
              {
                reportDate: date,
                organizationId,
                openingBalance: prevReport ? prevReport.closingBalance : 0,
                closingBalance: prevReport
                  ? activitySum.balance + prevReport.closingBalance
                  : activitySum.balance,
                totalCredits: activitySum.creditsVolume,
                totalDebits: activitySum.debitsVolume,
                cummulativeCredits: prevReport
                  ? prevReport.cummulativeCredits + activitySum.creditsVolume
                  : activitySum.creditsVolume,
                cummulativeDebits: prevReport
                  ? prevReport.cummulativeDebits + activitySum.debitsVolume
                  : activitySum.debitsVolume,
                totalWalletCount: orgWalletCount,
                transactionsCount: activitySum.activities.length,
                cummulativeTransactionsCount: prevReport
                  ? prevReport.transactionsCount + activitySum.activities.length
                  : activitySum.activities.length,
              },
              {
                transaction: dbTransaction,
              },
            );
          } else {
            summary.closingBalance += activitySum.balance;
            summary.totalCredits += activitySum.creditsVolume;
            summary.totalDebits += activitySum.debitsVolume;
            summary.cummulativeCredits += activitySum.creditsVolume;
            summary.cummulativeDebits += activitySum.debitsVolume;
            summary.transactionsCount += activitySum.activities.length;
            summary.cummulativeTransactionsCount +=
              activitySum.activities.length;

            // summary.transactedWallets += activitySum.transactedWallets;
            summary.totalWalletCount = orgWalletCount;

            await summary.save({
              transaction: dbTransaction,
            });
          }

          await this.walletActivityRepo.bulkCreate(
            activitySum.activities.map((a) => {
              return {
                ...a,
                organizationWalletSummaryId: summary?.id,
                createdAt: new Date().getTime().toString(),
                id: uuidv4(),
              };
            }),
            {
              transaction: dbTransaction,
              returning: true,
              hooks: true,
            },
          );
        }

        await this.walletEventRepo.update(
          {
            isTreated: true,
          },
          {
            where: {
              id: {
                [Op.in]: eventIds,
              },
            },
            transaction: dbTransaction,
          },
        );

        // await dbTransaction.commit();
      });
    } catch (e) {
      console.log(e);
    }
  }

  async listWalletActivities(params: {
    query: WalletActivityPaginationQueryDto;
    organizationId?: string;
  }): Promise<WalletActivityModel[]> {
    const query = params.query;
    const pageNumber = query.pageNumber ? Number(query.pageNumber) : 1;
    const pageSize = query.pageSize ? Number(query.pageSize) : 100;
    const order = query.order === 'NEWEST_FIRST' ? 'DESC' : 'ASC';

    let filterJson: Record<any, any> = {};

    if (query.minimumAmount || query.maximumAmount) {
      if (query.minimumAmount && query.maximumAmount) {
        filterJson = {
          [Op.and]: [
            {
              amount: {
                [Op.gte]: query.minimumAmount,
              },
            },
            {
              amount: {
                [Op.lte]: query.maximumAmount,
              },
            },
          ],
        };
      } else if (query.minimumAmount) {
        filterJson.amount = {
          [Op.gte]: query.minimumAmount,
        };
      } else {
        filterJson.amount = {
          [Op.lte]: query.maximumAmount,
        };
      }
    }

    if (query.startDate || query.endDate) {
      if (query.startDate && query.endDate) {
        const beginDate = new Date(query.startDate).getTime();
        const endDate = new Date(query.endDate).getTime();
        filterJson = {
          [Op.and]: [
            {
              activityDate: {
                [Op.gte]: beginDate,
              },
            },
            {
              activityDate: {
                [Op.lte]: endDate,
              },
            },
          ],
        };
      } else if (query.startDate) {
        const beginDate = new Date(query.startDate).getTime();
        filterJson.activityDate = {
          [Op.gte]: beginDate,
        };
      } else if (query.endDate) {
        const endDate = new Date(query.endDate).getTime();
        filterJson.activityDate = {
          [Op.lte]: endDate,
        };
      }
    }

    if (query.type) {
      filterJson.crdr = query.type;
    }
    if (query.transactionCategory) {
      filterJson.type = query.transactionCategory;
    }

    if (query.activity) {
      if (query.activity === 'transaction') {
        filterJson.balance = {
          [Op.ne]: null,
        };
      } else {
        filterJson.balance = {
          [Op.eq]: null,
        };
      }
    }

    if (query.internalAccountId) {
      filterJson.internalAccountId = query.internalAccountId;
    }

    if (query.reportSummaryId) {
      filterJson.organizationWalletSummaryId = query.reportSummaryId;
    }

    if (params.organizationId) {
      filterJson.organizationId = params.organizationId;
    }

    const activities = await this.walletActivityRepo.findAll({
      where: filterJson,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [['createdAt', order]],
    });

    return activities;
  }

  async getReportSummary(params: {
    date?: string;
    organizationId: string;
  }): Promise<WalletReportSummaryModel> {
    let date = new Date().toDateString();

    if (params.date) {
      date = new Date(params.date).toDateString();
    }

    const report = await this.walletReportSummaryRepo.findOne({
      where: {
        organizationId: params.organizationId,
        reportDate: date,
      },
    });

    if (!report) {
      throw new AppInputException('No Report for the specified date');
    }

    const activeWalletCount = await this.walletActivityRepo.count({
      where: {
        organizationWalletSummaryId: report.id,
      },
      distinct: true,
      col: 'internalAccountId',
    });

    return {
      ...report.dataValues,
      activeWalletCount,
    };
  }

  async listReportSummaries(params: {
    query: WalletReportSummaryPaginationQueryDto;
    organizationId?: string;
  }): Promise<{
    activeWalletCount: number;
    reportSummaries: WalletReportSummaryModel[];
  }> {
    const query = params.query;
    const pageNumber = query.pageNumber ? Number(query.pageNumber) : 1;
    const pageSize = query.pageSize ? Number(query.pageSize) : 100;
    const order = query.order === 'NEWEST_FIRST' ? 'DESC' : 'ASC';
    let filterJson: Record<any, any> = {};
    let filterJson2: Record<any, any> = {};

    if (query.startDate || query.endDate) {
      if (query.startDate && query.endDate) {
        const beginDate = new Date(query.startDate).getTime();
        const endDate = new Date(query.endDate).getTime();
        filterJson = {
          [Op.and]: [
            {
              createdAt: {
                [Op.gte]: beginDate,
              },
            },
            {
              createdAt: {
                [Op.lte]: endDate,
              },
            },
          ],
        };
        filterJson2 = {
          [Op.and]: [
            {
              activityDate: {
                [Op.gte]: beginDate,
              },
            },
            {
              activityDate: {
                [Op.lte]: endDate,
              },
            },
          ],
        };
      } else if (query.startDate) {
        const beginDate = new Date(query.startDate).getTime();
        filterJson.createdAt = {
          [Op.gte]: beginDate,
        };
        filterJson2.activityDate = {
          [Op.gte]: beginDate,
        };
      } else if (query.endDate) {
        const endDate = new Date(query.endDate).getTime();
        filterJson.createdAt = {
          [Op.lte]: endDate,
        };
        filterJson2.activityDate = {
          [Op.lte]: endDate,
        };
      }
    }

    if (params.organizationId) {
      filterJson.organizationId = params.organizationId;
      filterJson2.organizationId = params.organizationId;
    }

    const report = await this.walletReportSummaryRepo.findAll({
      where: filterJson,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [['createdAt', order]],
    });

    if (!report) {
      throw new AppInputException('No Report for the specified date');
    }

    const activeWalletCount = await this.walletActivityRepo.count({
      where: filterJson,
      distinct: true,
      col: 'internalAccountId',
    });

    return {
      reportSummaries: report,
      activeWalletCount,
    };
  }

  async listWalletAccountStatements(params: {
    query: WalletActivityPaginationQueryDto;
    internalAccountId: string;
  }): Promise<AccountStatementDto[]> {
    if (!params.query.startDate || !params.query.endDate) {
      throw new AppInputException('Start and end date is required');
    }

    if (!params.query.internalAccountId) {
      throw new AppInputException('Internal account ID required');
    }

    const wallet = await this.walletRepo.findOne({
      where: {
        accountNumber: params.internalAccountId,
      },
    });

    if (!wallet) {
      throw new AppInputException('Invalid Internal account ID');
    }

    params.query.internalAccountId = wallet.accountNumber;
    params.query.activity = 'transaction';

    const walletActivities = await this.listWalletActivities({
      query: params.query,
      organizationId: wallet.organizationId,
    });

    const statements: {
      date: string;
      debit: string;
      credit: string;
      reference: string;
      balance: string;
    }[] = [];

    for (const activity of walletActivities) {
      let dr = '';
      let cr = '';

      if (activity.crdr === 'cr') {
        cr = (activity.amount ?? 0).toString();
      } else if (activity.crdr === 'dr') {
        dr = (activity.amount ?? 0).toString();
      }

      statements.push({
        date: activity.activityDate,
        credit: cr,
        debit: dr,
        reference: activity.metaInfo?.reference ?? '',
        balance: (activity.balance ?? 0).toString(),
      });
    }

    return statements;
  }

  async exportStatementsForWallet(params: {
    query: WalletActivityPaginationQueryDto;
    internalAccountId: string;
  }): Promise<Buffer> {
    if (!params.query.startDate || !params.query.endDate) {
      throw new AppInputException('Start and end date is required');
    }

    if (!params.query.internalAccountId) {
      throw new AppInputException('Internal account ID required');
    }

    const wallet = await this.walletRepo.findOne({
      where: {
        accountNumber: params.internalAccountId,
      },
    });

    if (!wallet) {
      throw new AppInputException('Invalid Internal account ID');
    }

    params.query.internalAccountId = wallet.accountNumber;
    params.query.activity = 'transaction';

    const walletActivities = await this.listWalletActivities({
      query: params.query,
      organizationId: wallet.organizationId,
    });
    const workbook = this.workbookService.createWorkbook();
    const sheet1 = workbook.createSheet({
      sheetName: 'statements',
    });
    const period = `${new Date(
      params.query.startDate,
    ).toDateString()} - ${new Date(params.query.endDate).toDateString()}`;
    let totalCredit = 0;
    let totalDebit = 0;
    const statements: string[][] = [
      ['Date', 'Debit', 'Credit', 'Reference', 'Memo'],
    ];

    for (const activity of walletActivities) {
      let dr = '';
      let cr = '';

      if (activity.crdr === 'cr') {
        totalCredit += activity.amount ?? 0;
        cr = (activity.amount ?? 0).toString();
      } else if (activity.crdr === 'dr') {
        totalDebit += activity.amount ?? 0;
        dr = (activity.amount ?? 0).toString();
      }

      statements.push([
        activity.activityDate,
        dr,
        cr,
        activity.metaInfo?.reference ?? '',
        activity.description,
      ]);
    }

    workbook.addRow(sheet1, [
      'Account Name',
      wallet.accountName,
      '',
      'Total Debit',
      `${totalDebit}`,
    ]);
    workbook.addRow(sheet1, [
      'Period',
      period,
      '',
      'Total Credit',
      `${totalCredit}`,
    ]);
    workbook.addRow(sheet1, [
      'Account Number',
      wallet.accountNumber,
      '',
      '',
      '',
    ]);
    workbook.addRows(sheet1, statements);
    const filtPath = `${cwd()}/temp/output.xlsx`;

    await workbook.saveWorkbookToExcel(filtPath);

    const fileBuf = fs.readFileSync(filtPath);

    fs.unlinkSync(filtPath);

    return fileBuf;
  }

  private processTransactionEvent(
    evt: WalletEventLogModel,
    activityMap: Map<string, ActivitySummary>,
  ): Map<string, ActivitySummary> {
    for (const tx of evt.payload.transactions) {
      const key = this.composeKey(Number(evt.createdAt), tx.organizationId);
      let orgSummary = activityMap.get(key);

      if (orgSummary) {
        if (tx.crdr === 'cr') {
          orgSummary.balance += tx.amount;
          orgSummary.creditsVolume += tx.amount;
        } else {
          orgSummary.balance -= tx.amount;
          orgSummary.debitsVolume += tx.amount;
        }

        orgSummary.activities.push({
          internalAccountId: tx.internalAccountId,
          activityName: tx.type,
          description: tx.narration,
          type: tx.type,
          organizationId: tx.organizationId,
          activityDate: evt.createdAt,
          crdr: tx.crdr,
          eventId: evt.id,
          senderReceiverInfo: tx.recipientInfo,
          transactionId: tx.transactionId,
          amount: tx.amount,
          balance: tx.balance,
          metaInfo: tx.metaInfo,
        });
      } else {
        let balance = 0;
        let creditsVolume = 0;
        let debitsVolume = 0;

        if (tx.crdr === 'cr') {
          balance += tx.amount;
          creditsVolume += tx.amount;
        } else {
          balance -= tx.amount;
          debitsVolume += tx.amount;
        }
        orgSummary = {
          balance,
          creditsVolume,
          debitsVolume,
          activities: [
            {
              internalAccountId: tx.internalAccountId,
              activityName: tx.type,
              description: tx.narration,
              type: tx.type,
              organizationId: tx.organizationId,
              activityDate: evt.createdAt,
              crdr: tx.crdr,
              eventId: evt.id,
              senderReceiverInfo: tx.recipientInfo,
              transactionId: tx.transactionId,
              amount: tx.amount,
              balance: tx.balance,
              metaInfo: tx.metaInfo,
            },
          ],
        };

        activityMap.set(key, orgSummary);
      }
    }

    return activityMap;
  }

  private processPeripheralEvent(
    evt: WalletEventLogModel,
    activityMap: Map<string, ActivitySummary>,
  ): Map<string, ActivitySummary> {
    const metaData = evt.payload.metaData;

    if (!metaData || !metaData.organizationId) {
      return activityMap;
    }

    const key = this.composeKey(Number(evt.createdAt), metaData.organizationId);
    let orgSummary = activityMap.get(key);

    if (orgSummary) {
      orgSummary.activities.push({
        internalAccountId: metaData.internalAccountId ?? '',
        activityName: evt.payload.name,
        organizationId: metaData.organizationId,
        activityDate: evt.createdAt,
        description: metaData.description ?? '',
        type: evt.type,
        eventId: evt.id,
        metaInfo: {},
      });

      if (evt.eventName === 'organization_balance_sync') {
        orgSummary.balance = metaData.balance ?? orgSummary.balance;
      }
    } else {
      orgSummary = {
        balance: 0,
        creditsVolume: 0,
        debitsVolume: 0,
        activities: [
          {
            internalAccountId: metaData.internalAccountId ?? '',
            activityName: evt.payload.name,
            organizationId: metaData.organizationId,
            activityDate: evt.createdAt,
            description: metaData.description ?? '',
            type: evt.type,
            eventId: evt.id,
            metaInfo: {},
          },
        ],
      };

      if (evt.eventName === 'organization_balance_sync') {
        orgSummary.balance = metaData.balance ?? orgSummary.balance;
      }

      activityMap.set(key, orgSummary);
    }

    return activityMap;
  }

  async emitPoolWalletBalance(params: { poolWalletTag: string }) {
    if (params.poolWalletTag === 'little_app_pool_wallet') {
      this.eventEmitter.emit('little.pool-wallet.sum', {
        walletTag: params.poolWalletTag,
      });
    }
  }

  private composeKey(timeStamp: number, organizationId: string): string {
    const dateStr = new Date(timeStamp).toDateString();
    return `${dateStr}___${organizationId}`;
  }

  private decomposeKey(key: string): {
    date: string;
    organizationId: string;
  } {
    const split = key.split('___');

    if (split.length !== 2) {
      throw new AppException('Invalid Key');
    }

    return {
      date: split[0],
      organizationId: split[1],
    };
  }

  private previousDay(dateStr: string): string {
    const currentDate = new Date(dateStr);

    // Instantiate another object (based on the current), so we won't mutate the currentDate object
    const yesterday = new Date(currentDate);
    yesterday.setDate(yesterday.getDate() - 1);

    console.log(yesterday);
    return yesterday.toDateString();
  }

  private async getWalletData(params: { organizationId: string }): Promise<{
    walletCount: number;
  }> {
    let walletCount = await this.walletRepo.count({
      where: {
        organizationId: params.organizationId,
      },
    });

    if (walletCount === 0) {
      walletCount = await this.walletRepo.count({
        where: {
          ownerId: params.organizationId,
        },
      });
    }

    return {
      walletCount,
    };
  }

  private isLittleWallet(accountName: string): boolean {
    if (accountName.includes('Little -') || accountName.includes('Little-')) {
      return true;
    } else {
      return false;
    }
  }

  private isRevstackWallet(accountName: string): boolean {
    if (
      accountName.includes('Revstack -') ||
      accountName.includes('Customer -')
    ) {
      return true;
    } else {
      return false;
    }
  }

  private isEmployeeWallet(accountName: string): boolean {
    if (
      accountName.includes('Wagestack -') ||
      accountName.includes('Wagestack') ||
      accountName.toLowerCase().includes('wagestack') ||
      accountName.toLowerCase().includes('wagestack -')
    ) {
      return true;
    } else {
      return false;
    }
  }

  private isSchoolableWallet(accountName: string): boolean {
    if (
      accountName.includes('Schoolable -') ||
      accountName.includes('Schoolable') ||
      accountName.toLowerCase().includes('schoolable') ||
      accountName.toLowerCase().includes('schoolable -')
    ) {
      return true;
    } else {
      return false;
    }
  }
}
