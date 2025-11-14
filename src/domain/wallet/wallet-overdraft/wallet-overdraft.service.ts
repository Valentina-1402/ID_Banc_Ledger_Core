/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable } from '@nestjs/common';
import { Op } from 'sequelize';
import { APP_REPOSITORIES } from 'src/core/constants';
import WalletOverdraftSessionModel from 'src/core/database/models/wallet-overdraft-session.model';
import WalletOverdraftModel from 'src/core/database/models/wallet-overdraft.model';
import { TransactionChargeRepository } from 'src/core/database/repositories/transaction-charge.repo';
import { WalletOverdraftSessionRepository } from 'src/core/database/repositories/wallet-overdraft-session.repo';
import { WalletOverdraftTransactionRepository } from 'src/core/database/repositories/wallet-overdraft-transaction.repo';
import { WalletOverdraftRepository } from 'src/core/database/repositories/wallet-overdraft.respo';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { AppInputException } from 'src/core/exceptions';
import {
  WalletOverdraftSessionStatus,
  WalletOverdraftStatus,
  WalletOverdraftTransactionStatus,
} from 'src/core/types/enums';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { DateStamp, DateUtil } from 'src/core/utils/date';
import {
  HttpFullQuery,
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { AccountService } from 'src/domain/ledger/account/account.service';
import { LedgerService } from 'src/domain/ledger/ledger.service';
import { OnEvent } from '@nestjs/event-emitter';
import { WalletOverdraftProfileRepository } from 'src/core/database/repositories/wallet-overdraft-profile.repo';
import axios from 'axios';
import WalletOverdraftProfileModel from 'src/core/database/models/wallet-overdraft-profile';
import WalletOverdraftTransactionModel from 'src/core/database/models/wallet-overdraft-transaction.model';

enum RequestMethods {
  POST = 'POST',
  GET = 'GET',
  PUT = 'PUT',
  PATCH = 'PATCH',
  DELETE = 'DELETE',
}

@Injectable()
export class WalletOverdraftService {
  constructor(
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(APP_REPOSITORIES.WALLET_OVERDRAFT)
    private readonly walletOverdraftRepo: WalletOverdraftRepository,
    @Inject(APP_REPOSITORIES.WALLET_OVERDRAFT_SESSION)
    private readonly walletOverdraftSessionRepo: WalletOverdraftSessionRepository,
    @Inject(APP_REPOSITORIES.WALLET_OVERDRAFT_TRANSACTION)
    private readonly walletOverdraftTransactionRepo: WalletOverdraftTransactionRepository,
    @Inject(APP_REPOSITORIES.TRANSACTION_CHARGE)
    private readonly transactionChargeRepo: TransactionChargeRepository,
    @Inject(APP_REPOSITORIES.WALLET_OVERDRAFT_PROFILE)
    private readonly walletOverdraftProfileRepo: WalletOverdraftProfileRepository,
    readonly ledgerService: LedgerService,
    readonly accountService: AccountService,
  ) {}

  async activateOverdraft(params: {
    walletId: string;
  }): Promise<WalletOverdraftModel> {
    const wallet = await this.walletRepo.findByPk(params.walletId);

    if (!wallet) {
      throw new AppInputException('Invalid wallet Id');
    }

    const overdraftExist = await this.walletOverdraftRepo.findOne({
      where: {
        walletId: wallet.id,
      },
    });

    if (overdraftExist) {
      // throw new AppInputException(
      //   'Overdraft already activated for this wallet',
      // );
      return overdraftExist;
    }

    const ledgerAccounts =
      await this.accountService.createAdditionalInternalAccounts({
        ownerId: wallet.ownerId,
        mainAccountNumber: wallet.ledgerAccountNumber,
        ledgerAccountLabels: ['A6', 'A7'],
      });

    const overdraft = await this.walletOverdraftRepo.create({
      ownerId: wallet.ownerId,
      walletId: wallet.id,
      overdraftLedgerAccountNumber:
        ledgerAccounts[0].label === 'A6'
          ? ledgerAccounts[0].accountNumber
          : ledgerAccounts[1].accountNumber,
      accruedInterestLedgerAccountNumber:
        ledgerAccounts[1].label === 'A7'
          ? ledgerAccounts[1].accountNumber
          : ledgerAccounts[0].accountNumber,
      status: WalletOverdraftStatus.GOOD_STANDING,
    });

    return overdraft;
  }

  async giveOverdraft(params: {
    amount: number;
    walletId: string;
    memo?: string;
  }): Promise<void> {
    const overdraftWallet = await this.walletOverdraftRepo.findOne({
      where: {
        walletId: params.walletId,
      },
    });

    if (!overdraftWallet) {
      throw new AppInputException(
        'Given wallet is not an overdraft wallet type',
      );
    }

    const wallet = await this.walletRepo.findByPk(overdraftWallet.walletId);

    if (!wallet) {
      throw new AppInputException('Invalid wallet ID');
    }

    const mainAccount = await this.accountService.getAccount({
      accountNumber: wallet.ledgerAccountNumber,
    });

    let overdraftAmount = mainAccount.balance - params.amount;

    if (overdraftAmount >= 0) {
      throw new AppInputException(
        'Account must be low to qualify for overdraft',
      );
    }

    overdraftAmount = Math.abs(overdraftAmount);

    const overdraftProfile = await this.getOverdraftProfile({
      overdraftWallet,
    });

    if(!overdraftProfile.poolWalletInfo) {
      throw new AppInputException('Pool wallet info required')
    }

    if (
      overdraftAmount + overdraftWallet.overdraftBalance >
      overdraftProfile.negativeLimit
    ) {
      throw new AppInputException('Overdraft limit exceeded');
    }

    const currentSession = await this.walletOverdraftSessionRepo.findOne({
      where: {
        walletOverdraftId: overdraftWallet.id,
        status: {
          [Op.ne]: WalletOverdraftSessionStatus.COMPLETED,
        },
      },
    });

    const todayEndDate = new DateStamp();
    todayEndDate.addDays(overdraftProfile.moratoriumPeriod);
    const [tms] = todayEndDate.value();
    const endDate = new Date(tms);

    let session: WalletOverdraftSessionModel | null = null;

    if (currentSession) {
      session = currentSession;
    } else {
      session = await this.walletOverdraftSessionRepo.create({
        walletOverdraftId: overdraftWallet.id,
        status: WalletOverdraftSessionStatus.IN_PROGRESS,
        interestRate: overdraftProfile.interestRate,
        moratoriumStartDate: new Date(),
        moratoriumEndDate: endDate,
      });
      overdraftWallet.status = WalletOverdraftStatus.MORATORIUM_PERIOD;
    }

    const tx = await this.walletOverdraftTransactionRepo.create({
      amount: overdraftAmount,
      memo: `${params.memo ?? ''}--Overdraft_Payment`,
      walletOverdraftSessionId: session.id,
      walletOverdraftId: overdraftWallet.id,
      status: WalletOverdraftTransactionStatus.PENDING,
      walletOverdraftProfileId: overdraftProfile.profile?.id ?? undefined
    });

    const resp = await this.ledgerService.queuedGiveOverdraft({
      accountNumber: wallet.ledgerAccountNumber,
      amount: overdraftAmount,
      memo: 'Overdraft Payment',
      ownerId: wallet.ownerId,
      organizationId: wallet.organizationId,
      poolAccountInfo: overdraftProfile.poolWalletInfo,
    });

    overdraftWallet.overdraftBalance = Math.abs(resp.balance);
    overdraftWallet.overdraftActivated = true;
    tx.status = WalletOverdraftTransactionStatus.SUCCESSFUL;
    await overdraftWallet.save();
    await tx.save();
  }

  async repayOverdraft(params: {
    walletId: string;
    memo?: string;
  }): Promise<void> {
    const overdraftWallet = await this.walletOverdraftRepo.findOne({
      where: {
        walletId: params.walletId,
      },
    });

    if (!overdraftWallet) {
      throw new AppInputException(
        'Given wallet is not an overdraft wallet type',
      );
    }

    const wallet = await this.walletRepo.findByPk(overdraftWallet.walletId);

    if (!wallet) {
      throw new AppInputException('Invalid wallet ID');
    }

    const overdraftProfile = await this.getOverdraftProfile({
      overdraftWallet,
    });
    
    if(!overdraftProfile.poolWalletInfo) {
      throw new AppInputException('Pool wallet info required')
    }

    const currentSession = await this.walletOverdraftSessionRepo.findOne({
      where: {
        walletOverdraftId: overdraftWallet.id,
        status: {
          [Op.ne]: WalletOverdraftSessionStatus.COMPLETED,
        },
      },
    });

    if (!currentSession) {
      console.log('No current session found');
      return;
    }

    const mainAccount = await this.accountService.getAccount({
      accountNumber: wallet.ledgerAccountNumber,
    });

    const interestBalance = overdraftWallet.interestBalance;
    const overdraftBalance = overdraftWallet.overdraftBalance;
    let amount = mainAccount.balance;
    let interestAmount = 0;

    if (amount > interestBalance && interestBalance > 0) {
      amount -= interestBalance;
      interestAmount = interestBalance;
    } else if (amount <= interestBalance && interestBalance > 0) {
      amount = 0;
      interestAmount = mainAccount.balance;
    }

    if (interestAmount > 0) {
      const tx = await this.walletOverdraftTransactionRepo.create({
        amount: interestAmount,
        memo: 'Overdraft Interest Repayment',
        walletOverdraftSessionId: currentSession.id,
        walletOverdraftId: overdraftWallet.id,
        status: WalletOverdraftTransactionStatus.PENDING,
        walletOverdraftProfileId: overdraftProfile.profile?.id ?? undefined
      });

      const resp = await this.ledgerService.queuedRepayOverdraftInterest({
        accountNumber: wallet.ledgerAccountNumber,
        amount: interestAmount,
        memo: 'Overdraft Interest Repayment',
        ownerId: wallet.ownerId,
        organizationId: wallet.organizationId,
        poolAccountInfo: overdraftProfile.poolWalletInfo
      });

      overdraftWallet.interestBalance = resp.balance;
      overdraftWallet.lastRepaymentDate = new Date().getTime().toString();
      tx.status = WalletOverdraftTransactionStatus.SUCCESSFUL;
      await overdraftWallet.save();
      await tx.save();
    }

    if (amount > 0) {
      const repaymentAmount =
        amount > overdraftBalance ? overdraftBalance : amount;
      const tx = await this.walletOverdraftTransactionRepo.create({
        amount: repaymentAmount,
        memo: `${params.memo ?? ''}--Overdraft_Repayment`,
        walletOverdraftSessionId: currentSession.id,
        walletOverdraftId: overdraftWallet.id,
        status: WalletOverdraftTransactionStatus.PENDING,
        walletOverdraftProfileId: overdraftProfile.profile?.id ?? undefined
      });

      let success = false;

      try {
        const resp = await this.ledgerService.queuedRepayOverdraft({
          accountNumber: wallet.ledgerAccountNumber,
          amount: repaymentAmount,
          memo: 'Overdraft Repayment',
          ownerId: wallet.ownerId,
          organizationId: wallet.organizationId,
          poolAccountInfo: overdraftProfile.poolWalletInfo
        });

        overdraftWallet.overdraftBalance = Math.abs(resp.balance);
        overdraftWallet.lastRepaymentDate = new Date().getTime().toString();
        await overdraftWallet.save();

        if (resp.balance >= 0) {
          currentSession.status = WalletOverdraftSessionStatus.COMPLETED;
          await currentSession.save();
        }

        success = true;
      } catch (e) {
        console.log(e);
      }

      tx.status = success
        ? WalletOverdraftTransactionStatus.SUCCESSFUL
        : WalletOverdraftTransactionStatus.FAILED;
      await tx.save();
    }
  }

  async updateOverdraftWallet(params: {
    walletId: string;
    interestRate?: number;
    negativeLimit?: number;
    moratorium?: number;
  }): Promise<void> {
    const overdraftWallet = await this.walletOverdraftRepo.findOne({
      where: {
        walletId: params.walletId,
      },
    });

    if (!overdraftWallet) {
      throw new AppInputException(
        'Given wallet is not an overdraft wallet type',
      );
    }

    if (params.interestRate) {
      overdraftWallet.interestRate = params.interestRate;
    }

    if (params.negativeLimit) {
      overdraftWallet.negativeLimit = params.negativeLimit;
    }

    if (params.moratorium) {
      overdraftWallet.moratoriumPeriod = params.moratorium;
    }

    await overdraftWallet.save();
  }

  async updateInterestSession(params: {
    walletId: string;
    status: 'start' | 'pause';
  }): Promise<void> {
    const overdraftWallet = await this.walletOverdraftRepo.findOne({
      where: {
        walletId: params.walletId,
      },
    });

    if (!overdraftWallet) {
      throw new AppInputException(
        'Given wallet is not an overdraft wallet type',
      );
    }

    const session = await this.walletOverdraftSessionRepo.findOne({
      where: {
        walletOverdraftId: overdraftWallet.id,
        status: {
          [Op.in]: [
            WalletOverdraftSessionStatus.IN_PROGRESS,
            WalletOverdraftSessionStatus.PAUSED,
          ],
        },
      },
    });

    if (!session) {
      return;
    }

    if (params.status === 'start') {
      session.status = WalletOverdraftSessionStatus.IN_PROGRESS;
    }

    if (params.status === 'pause') {
      session.status = WalletOverdraftSessionStatus.PAUSED;
    }

    await session.save();
  }

  async listOverdraftWallets(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<WalletOverdraftModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.walletOverdraftRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.walletOverdraftRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async listOverdraftTransactions(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<WalletOverdraftTransactionModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.walletOverdraftTransactionRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.walletOverdraftTransactionRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async sumOverdraftInterest(params: { status?: string, profileId?: string }): Promise<{
    totalInterest: number;
  }> {
    let whereCondition = '';

    if (params.status) {
      whereCondition += `status = '${params.status}'`;
    }

    if(params.profileId) {
      whereCondition += params.status ? ` AND profile_id = '${params.profileId}' ` : `profile_id = '${params.profileId}'`;
    }

    if (!whereCondition) {
      whereCondition = '1 = 1';
    }

    const [balaceData] = await this.walletOverdraftRepo.sequelizeInstance.query(
      `SELECT SUM(interest_balance) from wallet_overdrafts WHERE ${whereCondition}`,
    );
    const balanceD = <any[]>balaceData;

    return {
      totalInterest: balanceD[0].sum ? <number>balanceD[0].sum : 0,
    };
  }

  async aggregateOverdraftValues(params: {
    profileId?: string;
  }): Promise<{
    totalOverdraftValue: number;
    totalOverdraftPaid: number;
    totalInterestAccrued: number;
    totalInterestEarned: number;
  }> {
    let whereCondition1 = '';
    let whereConditionOverdraftPaid = '';
    let whereConditionInterestEarned = '';

    if (params.profileId) {
      whereCondition1 += `profile_id = '${params.profileId}'`;
      whereConditionInterestEarned = `memo ilike 'Overdraft Interest Repayment' AND status = 'successful' AND wallet_overdraft_profile_id = '${params.profileId}'`
      whereConditionOverdraftPaid = `memo ilike '%--Overdraft_Repayment' AND status = 'successful' AND wallet_overdraft_profile_id = '${params.profileId}'`
    } else {
      whereCondition1 = '1 = 1';
      whereConditionInterestEarned = `memo ilike 'Overdraft Interest Repayment' AND status = 'successful'`
      whereConditionOverdraftPaid = `memo ilike '%--Overdraft_Repayment' AND status = 'successful'`
    }

    const [interestBalanceData] =
      await this.walletOverdraftRepo.sequelizeInstance.query(
        `SELECT SUM(interest_balance) from wallet_overdrafts WHERE ${whereCondition1}`,
      ); 
    const interestBalanceD = <any[]>interestBalanceData;

    const [overdraftBalanceData] =
      await this.walletOverdraftRepo.sequelizeInstance.query(
        `SELECT SUM(overdraft_balance) from wallet_overdrafts WHERE ${whereCondition1}`,
      );
    const overdraftBalanceD = <any[]>overdraftBalanceData;

    const [totalOverdraftPaidData] =
      await this.walletOverdraftRepo.sequelizeInstance.query(
        `SELECT SUM(amount) FROM wallet_overdraft_transactions WHERE ${whereConditionOverdraftPaid}`,
      );
    const totalOverdraftPaidD = <any[]>totalOverdraftPaidData;

    const [totalInterestEarnedData] =
      await this.walletOverdraftRepo.sequelizeInstance.query(
        `SELECT SUM(amount) from wallet_overdraft_transactions WHERE ${whereConditionInterestEarned}`,
      );
    const totalInterestEarnedD = <any[]>totalInterestEarnedData;

    return {
      totalOverdraftValue: overdraftBalanceD[0].sum
        ? <number>overdraftBalanceD[0].sum
        : 0,
      totalOverdraftPaid: totalOverdraftPaidD[0].sum
        ? <number>totalOverdraftPaidD[0].sum
        : 0,
      totalInterestAccrued: interestBalanceD[0].sum
        ? <number>interestBalanceD[0].sum
        : 0,
      totalInterestEarned: totalInterestEarnedD[0].sum
        ? <number>totalInterestEarnedD[0].sum
        : 0,
    };
  }

  async overdraftMetrics(params: {
    profileId?: string;
    walletType: string;
  }): Promise<{
    totalOverdraftWallets: number;
    totalInterestAccrued: number;
    totalOverdraftBalance: number;
  }> {
    let whereCondition = '';
    const filter: any = {
    }

    if (params.profileId) {
      whereCondition += `profile_id = '${params.profileId}'`;
      filter.profileId = params.profileId;
    } else {
      whereCondition = '1 = 1';
    }

    if(params.walletType === 'defaulting') {
      whereCondition += ` AND status = 'passed_due_date'`;
      filter.status = WalletOverdraftStatus.PASSED_DUE_DATE;
    } else {
      whereCondition += ` AND status <> 'passed_due_date'`
      filter.status = {
        [Op.ne]: WalletOverdraftStatus.PASSED_DUE_DATE,
      };
    }

    const walletCount = await this.walletOverdraftRepo.count({
      where: filter
    })

    const [interestBalanceData] =
      await this.walletOverdraftRepo.sequelizeInstance.query(
        `SELECT SUM(interest_balance) from wallet_overdrafts WHERE ${whereCondition}`,
      ); 
    const interestBalanceD = <any[]>interestBalanceData;

    const [overdraftBalanceData] =
      await this.walletOverdraftRepo.sequelizeInstance.query(
        `SELECT SUM(overdraft_balance) from wallet_overdrafts WHERE ${whereCondition}`,
      );
    const overdraftBalanceD = <any[]>overdraftBalanceData;

    return {
      totalOverdraftBalance: overdraftBalanceD[0].sum
        ? <number>overdraftBalanceD[0].sum
        : 0,
      totalOverdraftWallets: walletCount,
      totalInterestAccrued: interestBalanceD[0].sum
        ? <number>interestBalanceD[0].sum
        : 0,
    };
  }

  async listDefaultingWallets(params: { query: PaginationQueryDto }): Promise<{
    defaultingWallets: PaginatedResponseWithJoins<WalletOverdraftModel>;
    defaultRate: number;
  }> {
    const queryInput = HttpResourceQuery.extractQuery(params.query);
    const [date] = new DateStamp().addDays(-90).value();

    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      overdraftBalance: {
        $gt: 0,
      },
      lastRepaymentDate: {
        $lte: date,
      },
    });

    const wallets = await this.listOverdraftWallets({
      queryInput: mergedInput,
    });

    const [overdraftBalanceData] =
      await this.walletOverdraftRepo.sequelizeInstance.query(
        `SELECT SUM(overdraft_balance) from wallet_overdrafts WHERE 1 = 1`,
      );
    const overdraftBalanceD = <any[]>overdraftBalanceData;
    const totalOverdraft = overdraftBalanceD[0].sum
      ? <number>overdraftBalanceD[0].sum
      : 0;

    const [overdraftDefaultingBalanceData] =
      await this.walletOverdraftRepo.sequelizeInstance.query(
        `SELECT SUM(overdraft_balance) from wallet_overdrafts WHERE overdraft_balance > 0 AND last_repayment_date <= '${date}'`,
      );
    const overdraftDefaultingBalanceD = <any[]>overdraftDefaultingBalanceData;
    const totalDefaults = overdraftDefaultingBalanceD[0].sum
      ? <number>overdraftBalanceD[0].sum
      : 0;

    return {
      defaultingWallets: wallets,
      defaultRate: (totalDefaults / totalOverdraft) * 100,
    };
  }

  async getOverdraftWallet(params: {
    walletId: string;
  }): Promise<WalletOverdraftModel | undefined> {
    const overdraftWallet = await this.walletOverdraftRepo.findOne({
      where: {
        walletId: params.walletId,
      },
    });

    if (overdraftWallet) {
      return overdraftWallet;
    }
  }

  async handleOverdraftSessions(): Promise<void> {
    const pageSize = 50;
    const pageNumber = 1;
    let sessions: WalletOverdraftSessionModel[] = [];

    do {
      sessions = await this.walletOverdraftSessionRepo.findAll({
        where: {
          status: WalletOverdraftSessionStatus.IN_PROGRESS,
        },
        offset: (pageNumber - 1) * pageSize,
        limit: pageSize,
      });

      const today = new Date();

      for (const session of sessions) {
        const overdraftWallet = await this.walletOverdraftRepo.findByPk(
          session.walletOverdraftId,
        );
        if (!overdraftWallet) continue;

        if (today > session.moratoriumEndDate) {
          let n = 1;
          let beginDate = today;
          if (session.lastInterestAccruedDate) {
            n = DateUtil.differenceInDaysUtc(
              session.lastInterestAccruedDate,
              today,
            );
            beginDate = session.lastInterestAccruedDate;
          }

          for (let i = 1; i <= n; i++) {
            const dateString = new DateStamp(beginDate.getTime())
              .addDays(i - 1)
              .toString();
            await this.accrueInterest({
              overdraftWallet,
              session,
              passedDueData: true,
              dateString,
            });
          }

          session.lastInterestAccruedDate = new Date();
          await session.save();
        }
      }
    } while (sessions.length === pageSize);
  }

  async checkOverdraftStatus(params: {
    walletId: string;
    amount: number;
  }): Promise<void> {
    try {
      await this.giveOverdraft(params);
    } catch (e) {
      console.log(e);
    }
  }

  @OnEvent('wallet.overdraft.repay')
  async handleOverdraftRepayment(params: { walletId: string }) {
    try {
      await this.repayOverdraft(params);
    } catch (e) {
      console.log(e);
    }
  }

  private async accrueInterest(params: {
    overdraftWallet: WalletOverdraftModel;
    session: WalletOverdraftSessionModel;
    passedDueData: boolean;
    dateString: string;
  }): Promise<void> {
    const wallet = await this.walletRepo.findByPk(
      params.overdraftWallet.walletId,
    );

    if (!wallet) {
      throw new AppInputException('Invalid wallet ID');
    }

    const overdraftProfile = await this.getOverdraftProfile({
      overdraftWallet: params.overdraftWallet
    })

    const session = params.session;

    const interestAmount = Math.round(
      params.session.interestRate *
        0.0333333 *
        params.overdraftWallet.overdraftBalance *
        0.01,
    );
    const interestTx = await this.walletOverdraftTransactionRepo.create({
      amount: interestAmount,
      memo: `Overdraft Interest for ${params.dateString}`,
      walletOverdraftSessionId: session.id,
      walletOverdraftId: params.overdraftWallet.id,
      status: WalletOverdraftTransactionStatus.PENDING,
      walletOverdraftProfileId: overdraftProfile.profile?.id ?? undefined
    });
    const interestResp = await this.ledgerService.queuedAccrueOverdraftInterest(
      {
        accountNumber: wallet.ledgerAccountNumber,
        amount: interestAmount,
        memo: `Overdraft Interest for ${params.dateString}`,
        ownerId: wallet.ownerId,
        organizationId: wallet.organizationId,
      },
    );

    params.overdraftWallet.interestBalance = Math.abs(interestResp.balance);
    if (params.passedDueData) {
      params.overdraftWallet.status = WalletOverdraftStatus.PASSED_DUE_DATE;
    }
    interestTx.status = WalletOverdraftTransactionStatus.SUCCESSFUL;
    await params.overdraftWallet.save();
    await interestTx.save();

    // Send callback here
    if(overdraftProfile.profile && overdraftProfile.profile.callbackUrl) {
      const interestBalance =  params.overdraftWallet.interestBalance;
      const fullInterestAmount = Math.round(
        params.session.interestRate *
          params.overdraftWallet.overdraftBalance *
          0.01,
      );
      const percent = Math.fround((interestBalance / fullInterestAmount) * 0.01)
      const callbackPayload: Record<string, any> = {
        interestAccrued: Math.abs(interestResp.balance),
        percentage: 0,
        overdraftAmount: params.overdraftWallet.overdraftBalance,
      }

      if(percent >= 90 || percent === 50 || percent === 70) {
        callbackPayload.percentage = percent
        await this.sendCallback({
          url: overdraftProfile.profile.callbackUrl,
          payload: callbackPayload,
        })
      }
    }
  }

  private async getOverdraftProfile(params: {
    overdraftWallet?: WalletOverdraftModel;
  }): Promise<{
    interestRate: number;
    moratoriumPeriod: number;
    negativeLimit: number;
    poolWalletInfo?: {
      overdraftLedgerAccountNumber: string;
      interestRevenueLedgerAccountNumber: string;
      ownerId: string;
    },
    profile?: WalletOverdraftProfileModel
  }> {
    // const overdraftProfile = await this.transactionChargeRepo.findOne({
    //   where: {
    //     name: 'overdraft_profile',
    //   },
    // });

    if (!params.overdraftWallet) {
      return {
        interestRate: 3,
        moratoriumPeriod: 0,
        negativeLimit: 1000,
      };
    }

    if (!params.overdraftWallet.profileId) {
      return {
        interestRate: params.overdraftWallet?.interestRate ?? 3,
        moratoriumPeriod: params.overdraftWallet?.moratoriumPeriod ?? 0,
        negativeLimit: params.overdraftWallet?.negativeLimit ?? 1000,
      };
    }

    const overdraftProfile = await this.walletOverdraftProfileRepo.findByPk(
      params.overdraftWallet.profileId,
    );

    if (!overdraftProfile) {
      throw new AppInputException('Invalid overdraft profile ID');
    }

    if(!overdraftProfile.overdraftPoolWalletId || !overdraftProfile.interestRevenueWalletId) {
      throw new AppInputException('Overdraft pool wallets not found')
    }

    const poolWallet = await this.walletRepo.findByPk(overdraftProfile.overdraftPoolWalletId);
    const interestWallet = await this.walletRepo.findByPk(overdraftProfile.interestRevenueWalletId);

    if(!poolWallet || !interestWallet) {
      throw new AppInputException('Invalid Overdraft pool wallets ID')
    }

    return {
      interestRate: overdraftProfile.interestRate,
      moratoriumPeriod: overdraftProfile.moratoriumPeriod,
      negativeLimit: overdraftProfile.negativeLimit,
      poolWalletInfo: {
        overdraftLedgerAccountNumber: poolWallet.ledgerAccountNumber,
        interestRevenueLedgerAccountNumber: interestWallet.ledgerAccountNumber,
        ownerId: poolWallet.ownerId,
      },
      profile: overdraftProfile,
    };
  }

  private async sendCallback(params: {
    url: string;
    payload: any;
  }): Promise<any> {
    try {
      const resp = await axios({
        method: RequestMethods.POST,
        url: `${params.url}`,
        data: params.payload,
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return resp.data;
    } catch (e) {
      console.log(e);
      return {
        error: e,
      };
    }
  }
}
