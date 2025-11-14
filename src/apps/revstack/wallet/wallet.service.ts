/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-constant-condition */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { RevstackAppWalletRepository } from 'src/core/database/repositories/revstack/revstack-app-wallet.repo';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { RevstackUserService } from '../user/user.service';
import {
  CreateRevstackWalletDTO,
  RevstackAppAggregateWalletBalanceQueryDto,
  RevstackAppAggregateWalletBalanceQueryResponseDto,
} from "../dto/wallet.dto";
import { AppInputException } from "src/core/exceptions";
import {
  IWallet,
  WalletTransactionRepresentation,
} from "src/core/types/models/wallet.representation";
import { RevstackAppOrganizationRepository } from "src/core/database/repositories/revstack/revstack-app-organization.repo";
import { OrganizationService } from "src/domain/organization/organization.service";
import { ExportUtility } from "src/domain/utility/export";
import path from "path";
import { Response } from "express";
import * as fs from "fs";
import { REVSTACK_WALLET_OWNER_TYPE } from "src/core/types/enums";
import { PayedService } from "src/domain/wallet/wallet-providers/payed/payed.service";
import { InitialExternalTransferPayload } from "src/domain/wallet/dto/provider.dto";
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { APP_LABELS } from 'src/core/types/apps';
import { RevstackAppVirtualBalanceAggregationRepository } from 'src/core/database/repositories/revstack/revstack-app-virtual-balance-aggregation';
import { AppsService } from 'src/apps/apps.service';
import { NfcCardsService } from 'src/domain/cards/nfc.service';
import { RevstackCustomerRepository } from 'src/core/database/repositories/revstack/customer/customer.repo';
import { PaginatedResponseWithJoins } from "src/core/types/types";
import { TransactionByWalletDto } from "src/domain/wallet/dto/wallet.dto";

@Injectable()
export class RevstackWalletService {
  constructor(
    @Inject(APP_REPOSITORIES.REVSTACK_APP_WALLET)
    private readonly revstackWalletRepo: RevstackAppWalletRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_ORGANIZATION)
    private readonly revstackOrgRepo: RevstackAppOrganizationRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_VIRTUAL_BALANCE_AGGREGATION)
    private readonly revstacVirtualBalanceAggregation: RevstackAppVirtualBalanceAggregationRepository,
    private readonly walletService: WalletService,
    private readonly revstackUserService: RevstackUserService,
    private readonly orgService: OrganizationService,
    private readonly exportUtil: ExportUtility,
    private readonly payedService: PayedService,
    private readonly appsService: AppsService,
    private readonly cardService: NfcCardsService,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_CUSTOMER)
    private customerRepository: RevstackCustomerRepository,
  ) {}

  async createWallet(params: CreateRevstackWalletDTO): Promise<{
    accountNumber: string;
    ledgerAccountNumber: string;
    walletId: string;
  }> {
    const revstackUser = await this.revstackUserService.findRevstackUserById(
      params.userId
    );

    if (!revstackUser)
      throw new AppInputException("User not found on Revstack");

    const user = await this.revstackUserService.findUserByRevstackUserId(
      revstackUser.userId
    );

    if (!user) throw new AppInputException("User not found");

    const revstackOrg = await this.revstackOrgRepo.findOne({
      where: { id: params.organizationId },
    });

    if (!revstackOrg)
      throw new AppInputException("Organization not found on Revstack");

    const org = await this.orgService.findById(revstackOrg.organizationId);

    if (!org) throw new AppInputException("Organization not found");

    const wallet = await this.walletService.createWallet({
      ownerId: user.id,
      currency: params.currency,
      accountName: params.accountName,
      organizationId: org.id,
    });

    const revstackWallet = await this.revstackWalletRepo.create({
      walletId: wallet.walletId,
      revstackOwnerId: params.userId,
      revstackOrganizationId: params.organizationId,
      type: params.walletOwnerType,
    });

    return {
      accountNumber: wallet?.accountNumber,
      ledgerAccountNumber: wallet.ledgerAccountNumber,
      walletId: revstackWallet.id,
    };
  }

  async updateWallet(params: {
    walletId: string;
    accountName: string;
  }): Promise<void> {
    await this.walletService.updateWallet(params);
  }

  async findWalletByOwnerId(id: string): Promise<IWallet> {
    const revstackWallet = await this.revstackWalletRepo.findOne({
      where: { revstackOwnerId: id },
    });

    if (!revstackWallet)
      throw new AppInputException("User has no existing wallet");

    const wallet = await this.findWalletByRevstackWalletId(
      revstackWallet.walletId
    );

    return {
      ...wallet,
      walletId: revstackWallet.id,
    };
  }

  async findWalletByOrgId(id: string): Promise<IWallet[]> {
    const revstackWallet = await this.revstackWalletRepo.findAll({
      where: { revstackOrganizationId: id },
    });

    if (!revstackWallet)
      throw new AppInputException("Organization has no existing wallet");

    const wallets = revstackWallet.map(async (wallet) => {
      const walletData = await this.returnWalletByRevstackWalletId(
        wallet.walletId
      );
      return {
        ...walletData,
        walletId: wallet.id,
        revstackOrganizationId: wallet.revstackOrganizationId,
      };
    });
    const resolvedWallets = await Promise.all(wallets);

    return resolvedWallets;
  }

  async returnWalletByRevstackWalletId(walletId: string): Promise<IWallet> {
    const wallet = await this.walletService.getUserAccountByWalletId(walletId);
    return wallet;
  }

  async findWalletByRevstackWalletId(walletId: string): Promise<IWallet> {
    console.log(walletId);
    const wallet = await this.walletService.getUserAccountByWalletId(walletId);

    if (wallet) throw new AppInputException("Wallet not found");

    return wallet;
  }

  async listWalletTransaction(params: {
    query: PaginationQueryDto;
    userId?: string;
    organizationId?: string;
  }) {
    // let user;
    // let org;
    let filter: any = {
      $and: [],
    };

    if (params.organizationId) {
      filter = {
        ...filter,
        $and: [{ organizationId: params.organizationId }],
      };
    }

    if (params.userId) {
      if (params.organizationId) {
        filter = {
          ...filter,
          $and: [
            { organizationId: params.organizationId, ownerId: params.userId },
          ],
        };
      } else {
        filter = {
          ...filter,
          $and: [{ ownerId: params.userId }],
        };
      }
    }

    const queryInput = HttpResourceQuery.extractQuery(params.query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, filter);
    const transactions = await this.walletService.listWalletTransactionsNew({
      queryInput: mergedInput,
    });

    return transactions;
  }

  async createOrganizationSettlementWallet(params: {
    organizationId: string;
    accountName: string;
  }): Promise<{
    accountNumber: string;
    nubanAccountNumber: string;
    walletId: string;
  }> {
    const revstackOrg = await this.revstackOrgRepo.findOne({
      where: { id: params.organizationId },
    });

    if (!revstackOrg)
      throw new AppInputException("Organization not found on Revstack");

    const org = await this.orgService.findById(revstackOrg.organizationId);

    if (!org) throw new AppInputException('Organization not found');
    if (!org.ownerId) throw new AppInputException('Organization has no owner');
    const wallet = await this.walletService.createNubanOrInternalWalletOnDev({
      ownerId: org.ownerId,
      currency: "NGN",
      accountName: params.accountName,
      organizationId: org.id,
      appId: APP_LABELS.REVSTACK_APP,
      walletConfig: {
        accountPrefix: "877",
      },
    });

    const revstackWallet = await this.revstackWalletRepo.create({
      walletId: wallet.walletId,
      revstackOwnerId: revstackOrg.revstackUserId,
      revstackOrganizationId: params.organizationId,
      walletOwnerType: "organization",
      type: REVSTACK_WALLET_OWNER_TYPE.ORGANIZATION,
    });

    return {
      accountNumber: wallet?.accountNumber,
      nubanAccountNumber: wallet.nubanAccountNumber,
      walletId: revstackWallet.id,
    };
  }

  async getOrganizationWallet(revstackOrganizationId: string) {
    const revstackOrganization = await this.revstackOrgRepo.findOne({
      where: { id: revstackOrganizationId },
    });

    if (!revstackOrganization)
      throw new AppInputException("Organization not found");

    const revstackWallet = await this.revstackWalletRepo.findOne({
      where: { revstackOrganizationId },
    });
    if (!revstackWallet) throw new AppInputException("Wallet not found");
    const wallet = await this.walletService.getUserAccountByWalletId(
      revstackWallet.walletId
    );
    return { ...wallet, revstackOrganizationId };
  }

  async getOrganizationWalletTransactions(
    organizationId: string,
    query: PaginationQueryDto
  ) {
    const revstackOrg = await this.revstackOrgRepo.findOne({
      where: { id: organizationId },
    });
    if (!revstackOrg) throw new AppInputException("Organization not found");
    let filter: any = {
      $and: [],
    };
    if (!revstackOrg.parentOrganization) {
      //if organization is parent, fetch all location organization ids and fetch all transactions under it
      const locationOrganizations = await this.revstackOrgRepo.findAll({
        where: { parentOrganization: organizationId },
      });
      const organizationIdsToQuery = locationOrganizations.map(
        (x) => x.organizationId
      );
      filter = {
        $and: [
          {
            organizationId: {
              $in: [...organizationIdsToQuery, revstackOrg.organizationId],
            },
          },
        ],
      };
    } else {
      filter = {
        $and: [{ organizationId: revstackOrg.organizationId }],
      };
    }
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, filter);
    const _query = { ...mergedInput };
    const transactions = await this.walletService.listWalletTransactionsNew({
      queryInput: _query,
    });
    return transactions;
  }

  async getWalletTransactionMetrics(organizationId: string) {
    const revstackOrg = await this.revstackOrgRepo.findOne({
      where: { id: organizationId },
    });
    if (!revstackOrg) throw new AppInputException("Organization not found");
    let orgIds = [revstackOrg.organizationId];
    if (!revstackOrg.parentOrganization) {
      //if organization is parent, fetch all location organization ids and fetch all transactions under it
      const locationOrganizations = await this.revstackOrgRepo.findAll({
        where: { parentOrganization: organizationId },
      });
      const organizationIdsToQuery = locationOrganizations.map(
        (x) => `'${x.organizationId}'`
      );
      orgIds = [...organizationIdsToQuery, `'${revstackOrg.organizationId}'`];
    }
    return this.walletService.fetchTransactionMetrics({
      organizationId: orgIds,
    });
  }

  async getOrganizationTransactionGrowthData(organizationId: string) {
    const revstackOrg = await this.revstackOrgRepo.findOne({
      where: { id: organizationId },
    });
    if (!revstackOrg) throw new AppInputException("Organization not found");
    let orgIds = [revstackOrg.organizationId];
    if (!revstackOrg.parentOrganization) {
      //if organization is parent, fetch all location organization ids and fetch all transactions under it
      const locationOrganizations = await this.revstackOrgRepo.findAll({
        where: { parentOrganization: organizationId },
      });
      const organizationIdsToQuery = locationOrganizations.map(
        (x) => `'${x.organizationId}'`
      );
      orgIds = [...organizationIdsToQuery, `'${revstackOrg.organizationId}'`];
    }

    return this.walletService.fetchTransactionGrowth({
      organizationId: orgIds,
    });
  }

  async getLocationWalletTransactions(
    organizationId: string,
    locationId: string,
    query: PaginationQueryDto
  ) {
    const revstackOrg = await this.revstackOrgRepo.findOne({
      where: { id: organizationId },
    });
    if (!revstackOrg) throw new AppInputException("Organization not found");
    let filter: any = {
      $and: [],
    };
    if (revstackOrg) {
      filter = {
        $and: [{ organizationId: revstackOrg.organizationId, locationId }],
      };
    }
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, filter);
    const _query = { ...mergedInput };
    const transactions = await this.walletService.listWalletTransactionsNew({
      queryInput: _query,
    });
    return transactions;
  }

  async getOrganizationWalletTransaction(
    organizationId: string,
    transactionId: string
  ) {
    const wallet = await this.getOrganizationWallet(organizationId);

    if (!wallet) throw new AppInputException("Organization has no wallet");
    console.log(transactionId);

    const transaction = await this.walletService.getWalletTransactionById(
      transactionId
    );
    return transaction;
  }

  async exportOrganizationWalletTransactions(
    organizationId: string,
    format: string,
    query: PaginationQueryDto,
    res: Response
  ) {
    const transactionsMeta = await this.listWalletTransaction({
      query,
      organizationId,
    });
    const transactions = transactionsMeta.list.map((t) => t.data);
    const exportFormat = format === "csv" || "xlsx" ? format : "csv";
    return this.exportTransactionsToCSV(transactions, exportFormat, res);
  }

  async exportTransactionsToCSV(
    transactions: WalletTransactionRepresentation[],
    exportFormat: string,
    res: Response
  ) {
    const wrk = this.exportUtil.createWorkbook();

    const transProcessed = transactions.map((trans) => {
      return {
        id: trans.id,
        amount: `${trans.amount}`,
        type: trans.type,
        memo: trans.memo || "",
        createdAt: trans.createdAt,
        paymentMethod: trans.paymentMethod,
        status: trans.status,
        "to account id": trans.toAccount?.id || "",
        "to account name": trans.toAccount?.name || "",
        "to account number": trans.toAccount?.accountNumber || "",
        "from account id": trans.fromAccount?.id || "",
        "from account name": trans.fromAccount?.name || "",
        "from account number": trans.fromAccount?.accountNumber || "",
        "customer name": trans.customerName,
        clientRef: trans.clientRef || "",
        chargeTxId: trans.chargeTxId || "",
      };
    });
    if (transProcessed.length < 1) {
      return res.status(400).send("No transactions found");
    }

    const headers =
      transProcessed.length > 0 ? Object.keys(transProcessed[0]) : [];

    const sheet = wrk.createSheet({
      sheetName: "Transactions",
      sheetHeader: headers.map((header) => ({ header: header, key: header })),
    });
    wrk.addRows(
      sheet,
      transProcessed.map((tx) => Object.values(tx))
    );
    const exportDirectory = path.join(__dirname, "exports");
    const exportFilePath = path.join(exportDirectory, "filecsv.csv");
    if (!fs.existsSync(exportDirectory)) {
      fs.mkdirSync(exportDirectory);
    }

    try {
      if (exportFormat === "csv") {
        await wrk.saveWorkbookToCSV(exportFilePath);
        res.setHeader(
          "Content-Disposition",
          `attachment; filename=transactions_${Date.now().toString()}.csv`
        );
        res.send(exportFilePath);
      } else {
        await wrk.saveWorkbookToExcel(exportFilePath);
        res.setHeader(
          "Content-Disposition",
          `attachment; filename=transactions_${Date.now().toString()}.xlsx`
        );
        res.download(exportFilePath, (err) => {
          if (err) {
            throw new AppInputException("Error exporting transactions");
          }
          // fs.unlinkSync(exportFilePath);
        });
      }
    } catch (error) {
      throw new AppInputException("Error exporting transactions");
    }
  }

  async transferFunds(params: RevstackWalletTransfer) {
    const tf = await this.walletService.walletToWalletTransfer(params);
    return tf;
  }

  async externalFundsTransfer(body: InitialExternalTransferPayload) {
    const extf = await this.payedService.initiateExternalBankTransfer(body);
    return extf;
  }

  async sumWalletBalances(
    params: RevstackAppAggregateWalletBalanceQueryDto
  ): Promise<RevstackAppAggregateWalletBalanceQueryResponseDto> {
    const revstackOrg = await this.revstackOrgRepo.findOne({
      where: { id: params.organizationId },
    });
    if (!revstackOrg) throw new AppInputException("Organization not found");
    if (!revstackOrg?.parentOrganization) {
      const chidrenOrg = await this.revstackOrgRepo.findAll({
        where: { parentOrganization: revstackOrg.id },
      });
      const childrenIds = chidrenOrg.map((x) => `'${x.organizationId}'`);
      return this.walletService.sumVirtualBalance({
        ...params,
        appId: APP_LABELS.REVSTACK_APP,
        organizationIds: [...childrenIds, `'${revstackOrg.organizationId}'`],
      });
    }

    return this.walletService.sumVirtualBalance({
      ...params,
      organizationId: revstackOrg.organizationId,
      appId: APP_LABELS.REVSTACK_APP,
    });
  }

  async storeBalance() {
    //get all revstack organizations
    const revstackOrgs = await this.revstackOrgRepo.findAll();

    // loop through them and for each one get their virtual balance
    for (let i = 0; i < revstackOrgs.length; i++) {
      const balance = await this.sumWalletBalances({
        organizationId: revstackOrgs[i].dataValues.id,
      });

      const currentBalance = balance?.balance || 0;

      // after getting their balances, store their balance in the virtual balance aggregation table
      const payload = {
        amount: Number(currentBalance),
        organizationId: revstackOrgs[i].dataValues.organizationId,
        ownerId: revstackOrgs[i].dataValues.revstackUserId,
      };

      try {
        await this.revstacVirtualBalanceAggregation.create(payload);
      } catch (e) {
        console.log("Store balance failed =>", e);
      }
    }
  }

  async listWalletTransactionsByAccountNumber(params: {
    accountNumber: string;
    query: PaginationQueryDto;
  }): Promise<PaginatedResponseWithJoins<TransactionByWalletDto>> {
    return this.walletService.listWalletTransactionsByAccountNumber(params);
  }
  async resolveCardOrganizationMixMatch(params: {cardPan: string}) {
    const card = await this.cardService.getCardByPan(params.cardPan);
    if (!card) throw new AppInputException('Card not found');
    const revstackCustomer = await this.customerRepository.findOne({
      where: { userId: card.userId },
    });
    if (!revstackCustomer) throw new AppInputException('Customer not found');
    const revstackOrg = await this.revstackOrgRepo.findOne({
      where: { id: revstackCustomer.organizationId },
    });
    if (!revstackOrg) throw new AppInputException('Organization not found');
    if (card.organizationId !== revstackOrg.organizationId) {
      card.organizationId = revstackOrg.organizationId;
      await card.save();
    }
    return card;
  }
}

export interface RevstackWalletTransfer {
  toAccountNumber: string;
  fromAccountNumber: string;
  amount: number;
  memo?: string;
  ownerId?: string;
  organizationId?: string;
  externalRef?: string;
  clientRef?: string;
  posSettlementTag?: string;
  serviceCharge?: {
    creditAccountNumber: string;
    chargeAmount: number;
  };
}
