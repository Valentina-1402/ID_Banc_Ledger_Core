import { Inject, Injectable } from '@nestjs/common';
import { WalletService } from 'src/domain/wallet/wallet.service';
import {
  AccountLienBalancesResponseDto,
  AddAccountLienDto,
  AddAccountLienResponseDto,
  AggregateWalletBalanceQueryDto,
  AggregateWalletBalanceQueryResponseDto,
  ChargeWalletDto,
  CreatePayrollChargeProfileDto,
  CreatePayrollChargeProfileResponseDto,
  FundWalletDto,
  RemoveAccountLienDto,
} from './dto';
import { AppInputException } from 'src/core/exceptions';
import WalletModel from 'src/core/database/models/wallet.model';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { APP_REPOSITORIES } from 'src/core/constants';
import { CustomDatabaseHelper } from 'src/core/utils/dbHelper';
import { VirtualAccountSessionRepository } from 'src/core/database/repositories/virtual-account-session.repo';
import { VirtualAccountProfileRepository } from 'src/core/database/repositories/virtual-account-profile.repo';
import VirtualAccountProfileModel from 'src/core/database/models/virtual-account-profile.model';
import VirtualAccountSessionModel from 'src/core/database/models/virtual-account-session.model';
import { IposPriceProfileRepository } from 'src/core/database/repositories/ipos-price-profile.repo';
import { IPOS_CHARGE_PROFILE_TYPE } from 'src/core/types/enums/pos.enums';
import { AccountService } from 'src/domain/ledger/account/account.service';

@Injectable()
export class AdminWalletService {
  private readonly internalWalletTags = [
    'card_request_revenue',
    'Schoolable (NGN)',
  ];

  private schoolablev3;

  constructor(
    private readonly walletService: WalletService,
    private readonly ledgerAccountService: AccountService,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(APP_REPOSITORIES.VIRTUAL_ACCOUNT_SESSION)
    private readonly virtualAccountSessionRepo: VirtualAccountSessionRepository,
    @Inject(APP_REPOSITORIES.VIRTUAL_ACCOUNT_PROFILE)
    private readonly virtualAccountProfileRepo: VirtualAccountProfileRepository,
    @Inject(APP_REPOSITORIES.IPOS_PRICE_PROFILE)
    private readonly iPriceProfileRepo: IposPriceProfileRepository,
  ) {
    const dbHelper = new CustomDatabaseHelper();
    this.schoolablev3 = dbHelper.SequelizeActiveDatabase();
  }

  async chargeWallet(params: ChargeWalletDto): Promise<{
    successful: boolean;
    txId: string;
  }> {
    const creditWallet = await this.walletService.getUserAccount(
      params.creditAccountNumber,
    );

    if (!this.internalWalletTags.includes(creditWallet.tag ?? '')) {
      throw new AppInputException('Credit wallet must be an internal wallet');
    }

    const resp = await this.walletService.walletToWalletTransfer({
      amount: params.amount,
      memo: params.memo ?? 'Charged wallet',
      toAccountNumber: params.creditAccountNumber,
      fromAccountNumber: params.accountNumber,
      organizationId: creditWallet.organizationId,
      ownerId: creditWallet.ownerId,
      lienReference: params.lienReference,
    });

    return resp;
  }

  async fundWallet(params: FundWalletDto): Promise<{
    successful: boolean;
    txId: string;
  }> {
    const debitWallet = await this.walletService.getUserAccount(
      params.debitAccountNumber,
    );

    if (!this.internalWalletTags.includes(debitWallet.tag ?? '')) {
      throw new AppInputException('Debit wallet must be an internal wallet');
    }

    const resp = await this.walletService.walletToWalletTransfer({
      amount: params.amount,
      memo: params.memo ?? 'Fund wallet',
      toAccountNumber: params.accountNumber,
      fromAccountNumber: params.debitAccountNumber,
      organizationId: debitWallet.organizationId,
      ownerId: debitWallet.ownerId,
    });

    return resp;
  }

  async listWallets(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<WalletModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.walletRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.walletRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async filterWalletByPrefix(
    prefix: string,
    params: {
      queryInput: HttpFullQuery;
    },
  ) {
    const queryInput = {
      pageNumber: params.queryInput.pageNumber,
      pageSize: params.queryInput.pageSize,
      order: params.queryInput.order,
      filter: { $and: [{ accountNumber: { $like: prefix + '%' } }] },
    };

    if (params.queryInput.filterWithJoin) {
      return await this.walletRepo
        .query({
          filter: queryInput.filter,
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.walletRepo
        .query({
          filter: queryInput.filter,
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .execute();
    }
  }

  async listChildrenWithMultipleWallets(params: {
    limit: number;
    page: number;
  }) {
    const [records] = await this.schoolablev3.query(
      'SELECT user_id, COUNT(*) FROM nfc_cards GROUP BY user_id HAVING COUNT(*) > 1',
    );

    const total = records.length;
    let pageNumber = params.page ?? 1;
    const pageSize = params.limit;
    const totalPages = Math.ceil(total / pageSize);
    if (pageNumber > totalPages) pageNumber = totalPages;

    const index = (pageNumber - 1) * pageSize;

    const users = [];
    if (records && records.length > 0) {
      let pageCount = 0;
      for (let start = index; start < total; start++) {
        if (pageCount <= pageSize) {
          const record: any = records[start];
          if (record.user_id != null) {
            const [user] = await this.schoolablev3.query(
              `SELECT first_name, last_name, middle_name, email_address, phone_number FROM users WHERE id = '${record.user_id}'`,
            );
            const [cards] = await this.schoolablev3.query(
              `SELECT id, wallet_id, pan, status, scheme, issuer, organization_id FROM nfc_cards WHERE user_id = '${record.user_id}'`,
            );

            const userCards: any = [];

            await Promise.all(
              cards.map(async (card: any) => {
                card.accountName = '';
                card.accountNumber = '';
                if (card.wallet_id) {
                  const [wallet] = await this.schoolablev3.query(
                    `SELECT account_name, account_number FROM wallets WHERE id = '${card.wallet_id}'`,
                  );
                  if (wallet.length > 0) {
                    const data: any = wallet[0];
                    card.accountName = data.account_name;
                    card.accountNumber = data.account_number;
                  }
                }
                userCards.push(card);
              }),
            );

            const userInfo: any = user ? user[0] : {};

            users.push({
              id: record.user_id,
              firstName: userInfo?.first_name,
              middleName: userInfo?.middle_name,
              lastName: userInfo?.last_name,
              email: userInfo?.email_address,
              phone: userInfo?.phone_number,
              cardCount: Number(record.count),
              cards: userCards,
            });
          }
          pageCount++;
        } else {
          break;
        }
      }
    }
    return {
      users,
      total,
      totalPages,
      pageSize,
      pageNumber,
    };
  }

  async sumWalletBalances(
    params: AggregateWalletBalanceQueryDto,
  ): Promise<AggregateWalletBalanceQueryResponseDto> {
    return this.walletService.sumVirtualBalance(params);
  }

  async listVirtualAccountSessions(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<VirtualAccountSessionModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.virtualAccountSessionRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.virtualAccountSessionRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async listVirtualAccountProfiles(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<VirtualAccountProfileModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.virtualAccountProfileRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.virtualAccountProfileRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async createPosChargeProfile(
    params: CreatePayrollChargeProfileDto,
  ): Promise<CreatePayrollChargeProfileResponseDto> {
    const chargeProfile = await this.iPriceProfileRepo.create({
      name: params.name,
      description: params.description,
      type: IPOS_CHARGE_PROFILE_TYPE.PAYROLL,
      chargeStructure: {
        flatFee: params.flatFee,
        chargePerEmployee: params.chargePerEmployee,
      },
    });

    return {
      id: chargeProfile.id,
    };
  }

  async lienAdd(params: AddAccountLienDto): Promise<AddAccountLienResponseDto> {
    const resp = await this.ledgerAccountService.addLien({
      ...params,
      accountNumber: params.ledgerAccountNumber,
    })

    return resp;
  }

  async lienRemove(params: RemoveAccountLienDto): Promise<boolean> {
    const success = await this.walletRepo.sequelizeInstance.transaction(async (dbTransaction) => {
      await this.ledgerAccountService.removeLien({
        lienReference: params.lienReference,
        amount: params.amount,
      }, dbTransaction);

      return true;
    });

    return success;
  }

  async getWalletLienBalance(params: {
    ledgerAccountNumber: string;
  }): Promise<AccountLienBalancesResponseDto> {
    const account = await this.ledgerAccountService.getAccount({
      accountNumber: params.ledgerAccountNumber,
    });

    return {
      accountBalance: account.balance,
      lienBalance: account.lienBalance,
    }
  }

  async listLiens(params: {
    queryInput: HttpFullQuery;
  }) {
    return this.ledgerAccountService.listLiens({
      queryInput: params.queryInput
    })
  }
}
