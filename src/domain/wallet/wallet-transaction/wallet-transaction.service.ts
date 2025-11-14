/* eslint-disable @typescript-eslint/no-explicit-any */

import { Inject, Injectable } from "@nestjs/common";
import {
  PaymentMethod,
  WalletTransactionStatus,
  WalletTransactionType,
} from "../../../core/types/enums";
import WalletTransactionModel from "../../../core/database/models/wallet-transaction.model";
import { AppInputException } from "../../../core/exceptions";
import { WalletTransactionRepresentation } from "../../../core/types/models/wallet.representation";
import { IGetQueries, PaginationService } from "../../../core/utils/pagination";
import { WalletTransactionRepository } from "src/core/database/repositories/wallet-transaction.repo";
import { WalletProviderLinksRepository } from "src/core/database/repositories/wallet-provider-links.repo";
import { WalletRepository } from "src/core/database/repositories/wallet.repo";
import { APP_REPOSITORIES, WALLET_TRANSACTION_ATTACHMENTS, WALLET_TRANSACTION_BUCKET_NAME } from "src/core/constants";
import {
  PaginatedResponseWithJoins,
  PaginationInput,
} from "src/core/types/types";
import { HttpFullQuery } from "src/core/utils/paginator/query-dto";
import { RevstackAppVirtualBalanceAggregationRepository } from "src/core/database/repositories/revstack/revstack-app-virtual-balance-aggregation";
import { extname } from "path";
import { SupabaseFileUploadService } from "src/core/services/supabase-file-upload.service";
import { DateUtil } from "src/core/utils/date";

@Injectable()
export class WalletTransactionService {
  constructor(
    private readonly transactionPaginationService: PaginationService<WalletTransactionModel>,
    @Inject(APP_REPOSITORIES.WALLET_TRANSACTION)
    private readonly walletTransactionRepo: WalletTransactionRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_VIRTUAL_BALANCE_AGGREGATION)
    private readonly virtualBalanceAggr: RevstackAppVirtualBalanceAggregationRepository,
    @Inject(APP_REPOSITORIES.WALLET_PROVIDER_LINKS)
    private readonly walletProviderLinkRepo: WalletProviderLinksRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    private readonly supabaseFileUploadService: SupabaseFileUploadService,
  ) {}

  async createWalletTransaction(params: {
    amount: number;
    toAccountNumber?: string;
    fromAccountNumber?: string;
    memo?: string;
    paymentMethod: PaymentMethod;
    type: WalletTransactionType;
    customerName: string;
    status: WalletTransactionStatus;
    ownerId?: string;
    organizationId?: string;
    externalRef?: string;
    clientRef?: string;
    chargeTxId?: string;
    reversedTxId?: string;
    txMetaData?: Record<string, any>;
    callbackMetaData?: Record<string, any>;
    externalAccountDetail?: Record<string, any>;
    sessionId?: string;
    posSettlementTag?: string;
    externalWalletProvider?: string;
    attachmentUrl?: string;
    id?: string;
  }): Promise<WalletTransactionRepresentation> {
    if (!params.toAccountNumber && !params.fromAccountNumber) {
      throw new AppInputException(
        "At least, one of toAccount or fromAccount is required!!!"
      );
    }

    if (params.clientRef) {
      const tx = await this.walletTransactionRepo.findOne({
        where: {
          clientRef: params.clientRef,
        },
      });

      if (tx) {
        throw new AppInputException("Client Ref already Exist");
      }
    }

    const createData: any = {
      amount: params.amount,
      paymentMethod: params.paymentMethod,
      type: params.type,
      toAccountNumber: params.toAccountNumber,
      fromAccountNumber: params.fromAccountNumber,
      memo: params.memo,
      status: params.status,
      customerName: params.customerName,
      ownerId: params.ownerId,
      organizationId: params.organizationId,
      externalRef: params.externalRef,
      clientRef: params.clientRef,
      chargeTxId: params.chargeTxId,
      shortTxRef: `TX-${new Date().getTime()}${Math.floor(
        Math.random() * 100
      )}`,
      reversedTxId: params.reversedTxId,
      txMetaData: params.txMetaData,
      callbackMetaData: params.callbackMetaData,
      externalAccountDetail: params.externalAccountDetail,
      sessionId: params.sessionId,
      posSettlementTag: params.posSettlementTag,
      externalWalletProvider: params.externalWalletProvider,
      attachmentUrl: params.attachmentUrl,
    };

    if (params.id) {
      createData.id = params.id;
    }

    const tx = await WalletTransactionModel.create(createData);

    return this.walletTxToRepresentation(tx);
  }

  async listWalletTransactionsOld(
    queryFilter: IGetQueries,
    params: {
      ownerId?: string;
      organizationId?: string;
    }
  ): Promise<{
    data: WalletTransactionRepresentation[];
    total: number;
    totalRecords: number;
    page: number;
  }> {
    const whereFilter: {
      ownerId?: string;
      organizationId?: string;
    } = {};

    if (params.ownerId) {
      whereFilter.ownerId = params.ownerId;
    }

    if (params.organizationId) {
      whereFilter.organizationId = params.organizationId;
    }

    const response = await this.transactionPaginationService.paginate({
      model: WalletTransactionModel,
      where: whereFilter,
      pagination: queryFilter,
    });

    const transactions: WalletTransactionRepresentation[] = [];

    for (const tx of response.data) {
      transactions.push(
        await this.walletTxToRepresentation(<WalletTransactionModel>tx)
      );
    }

    return {
      data: transactions,
      page: response.page,
      total: response.total,
      totalRecords: response.totalRecords,
    };
  }

  async listWalletTransactions(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<WalletTransactionModel>> {
    if (params.queryInput.filterWithJoin) {
      const filter: Record<string, any> = {
        filter: params.queryInput.filterWithJoin.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.walletTransactionRepo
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
      return await this.walletTransactionRepo.query(filter).execute();
    }
  }

  async listPaginatedWalletTransactions(params: {
    pagination?: PaginationInput;
  }): Promise<PaginatedResponseWithJoins<WalletTransactionModel>> {
    const transactions = await this.walletTransactionRepo
      .query(params.pagination)
      .execute();
    return transactions;
  }

  async fetchTransactionMetrics({
    organizationId,
  }: {
    organizationId: string[];
  }) {
    const query = `
    SELECT 
      COUNT(*) AS totalTransactionCount,
      SUM(ABS(amount)) AS totalVolume
    FROM 
      wallet_transactions
    WHERE 
      organization_id IN (${organizationId}) 
      AND status = 'successful'
      AND LOWER(customer_name) = LOWER('GetPayed Ledger')
  `;

    try {
      const [result] = await this.walletTransactionRepo.sequelizeInstance.query(
        query
      );
      const transactionData: any = result[0];
      return {
        count: transactionData.totaltransactioncount,
        volume: transactionData.totalvolume,
      };
    } catch (error) {
      console.error("Error executing query:", error);
      throw new Error("Failed to fetch transaction stats");
    }
  }

  async fetchTransactionGrowth({
    organizationId,
  }: {
    organizationId: string[];
  }) {
    const query = `WITH date_series AS (
    SELECT
        generate_series(
            to_timestamp((SELECT MIN("created_at") FROM "wallet_transactions" w
                          WHERE w."organization_id" IN (${organizationId})) / 1000),
            to_timestamp((SELECT MAX("created_at") FROM "wallet_transactions" w
                          WHERE w."organization_id" IN (${organizationId})) / 1000) + INTERVAL '1 day' - INTERVAL '1 second',
            '1 day'::interval
        )::date AS day
    ),
    daily_transactions AS (
        SELECT
            to_timestamp("created_at" / 1000)::date AS day,
            COUNT(*) AS transaction_count,
            SUM(ABS(amount)) AS total_volume
        FROM
            "wallet_transactions" w
        WHERE
            w."organization_id" IN (${organizationId})
            AND w.status = 'successful'
            AND LOWER(w.customer_name) = LOWER('GetPayed Ledger')
        GROUP BY
            to_timestamp("created_at" / 1000)::date
    ),
    cumulative_transactions AS (
        SELECT
            ds.day,
            COALESCE(dt.transaction_count, 0) AS transaction_count,
            COALESCE(dt.total_volume, 0) AS total_volume,
            SUM(COALESCE(dt.transaction_count, 0)) OVER (ORDER BY ds.day) AS cumulative_transaction_count,
            SUM(COALESCE(dt.total_volume, 0)) OVER (ORDER BY ds.day) AS cumulative_total_volume
        FROM
            date_series ds
        LEFT JOIN
            daily_transactions dt ON ds.day = dt.day
    ),
    filled_cumulative AS (
        SELECT
            day,
            COALESCE(cumulative_transaction_count,
                    LAG(cumulative_transaction_count) OVER (ORDER BY day)) AS filled_cumulative_transaction_count,
            COALESCE(cumulative_total_volume,
                    LAG(cumulative_total_volume) OVER (ORDER BY day)) AS filled_cumulative_total_volume
        FROM
            cumulative_transactions
    )
    SELECT
        day,
        filled_cumulative_transaction_count AS cumulative_transaction_count,
        filled_cumulative_total_volume AS cumulative_total_volume
    FROM
        filled_cumulative
    ORDER BY
        day;
    `;
    const [data] = await this.walletTransactionRepo.sequelizeInstance.query(
      query
    );

    return {
      data,
    };
  }

  async fetchDepositGrowth(params: { organizationId: string[] }) {
    const query = `WITH date_series AS (
    SELECT
        generate_series(
            to_timestamp((SELECT MIN("created_at") FROM "revstack_app_virtual_balance_aggregation" w
                           WHERE w."organization_id" IN (${params.organizationId})) / 1000),
            to_timestamp((SELECT MAX("created_at") FROM "revstack_app_virtual_balance_aggregation" w
                           WHERE w."organization_id" IN (${params.organizationId})) / 1000) + INTERVAL '1 day' - INTERVAL '1 second',
            '1 day'::interval
        )::date AS day
),
daily_balances AS (
    SELECT
        to_timestamp("created_at" / 1000)::date AS day,
        MAX("amount") AS max_daily_balance
    FROM
        "revstack_app_virtual_balance_aggregation" w
    WHERE
        w."organization_id" IN (${params.organizationId})
    GROUP BY
        to_timestamp("created_at" / 1000)::date
),
latest_balances AS (
    SELECT
        day,
        MAX(max_daily_balance) AS latest_balance
    FROM
        daily_balances
    GROUP BY
        day
)
SELECT
    ds.day,
    COALESCE(lb.latest_balance, 0) AS total_deposits
FROM
    date_series ds
LEFT JOIN
    latest_balances lb
ON
    ds.day = lb.day
ORDER BY
    ds.day;
`;

    const [data] = await this.virtualBalanceAggr.sequelizeInstance.query(query);

    return {
      data,
    };
  }

  async getWalletTransactionById(
    transactionId: string
  ): Promise<WalletTransactionRepresentation> {
    const tx = await this.walletTransactionRepo.findOne({
      where: {
        id: transactionId,
      },
    });

    if (!tx) {
      throw new AppInputException("Invalid Wallet transaction Id");
    }

    return this.walletTxToRepresentation(tx);
  }

  async getRawWalletTransactionById(
    transactionId: string
  ): Promise<WalletTransactionModel | undefined> {
    const tx = await this.walletTransactionRepo.findOne({
      where: {
        id: transactionId,
      },
    });

    if (tx) {
      return tx;
    }
  }

  async getRawReversalWalletTransactionById(
    mainTransactionId: string
  ): Promise<WalletTransactionModel | undefined> {
    const tx = await this.walletTransactionRepo.findOne({
      where: {
        reversedTxId: mainTransactionId,
      },
    });

    if (tx) {
      return tx;
    }
  }

  // async updateTransactionStatus(params: {
  //   txId: string;
  //   status: WalletTransactionStatus;
  // }): Promise<void> {
  //   const tx = await this.walletTransactionRepo.findOne({
  //     where: {
  //       id: params.txId,
  //     },
  //   });

  //   if (!tx) {
  //     throw new AppInputException('Invalid Wallet transaction Id');
  //   }

  //   tx.set('status', params.status);

  //   await tx.save();
  // }

  async updateTransactionStatus(params: {
    txId: string;
    status: WalletTransactionStatus;
    sessionId?: string;
    reason?: any;
    externalTxId?: string;
    callbackMetaData?: any;
  }): Promise<void> {
    const tx = await this.walletTransactionRepo.findOne({
      where: {
        id: params.txId,
      },
    });

    if (!tx) {
      throw new AppInputException("Invalid Wallet transaction Id");
    }

    tx.set("status", params.status);

    if (params.sessionId) {
      tx.set("sessionId", params.sessionId);
    }

    if (params.externalTxId) {
      tx.set("externalRef", params.externalTxId);
    }

    if (params.reason) {
      tx.set("txMetaData", params.reason);
      tx.changed("txMetaData", true);
    }

    if (params.callbackMetaData) {
      tx.set("callbackMetaData", params.callbackMetaData);
      tx.changed("callbackMetaData", true);
    }

    await tx.save();
  }

  async externalReferenceExists(
    externalRef: string | undefined
  ): Promise<boolean> {
    if (!externalRef) return false;

    const tx = await this.walletTransactionRepo.findOne({
      where: {
        externalRef,
      },
    });

    if (tx) {
      return true;
    }

    return false;
  }

  async getStatusByExternalReference(params: {
    externalRef?: string;
    clientRef?: string;
  }): Promise<WalletTransactionStatus | undefined> {
    let filter: any = {};

    if (params.externalRef) {
      filter = {
        externalRef: params.externalRef,
      };
    } else {
      filter = {
        clientRef: params.clientRef,
      };
    }
    const tx = await this.walletTransactionRepo.findOne({
      where: filter,
    });

    if (!tx) {
      return;
    }

    return tx.dataValues.status;
  }

  async updateTransaction(params: {
    txId: string;
    comment?: string;
    category?: string;
  }, file?: Express.Multer.File) {
    const tx = await this.walletTransactionRepo.findOne({
      where: {
        id: params.txId,
      },
    });

    if (!tx) {
      throw new AppInputException("Invalid Wallet transaction Id");
    }

    if (params.comment) {
      tx.set("comment", params.comment);
      tx.changed("comment", true);
    }

    if (params.category) {
      tx.set("category", params.category);
      tx.changed("category", true);
    }

    if (file) {
      const { url } = await this.uploadFileToSupabase(file);
      tx.set("attachmentUrl", url);
      tx.changed("attachmentUrl", true);
    }

    await tx.save();

    return await this.walletTxToRepresentation(tx);
  }

  async getTotalTransactionAmount(params: {
    accountNumber: string;
    today: boolean;
  }): Promise<number> {
    let sqlQuery = '';
    const accountNumber = params.accountNumber;

    if (params.today) {
      const today = new Date().getTime().toString();
      const startOfDay = DateUtil.startOfDay(today);
      const endOfDay = DateUtil.endOfDay(today);
      sqlQuery = `SELECT COALESCE(SUM(amount),0) AS total from wallet_transactions WHERE from_account_number = '${accountNumber}' AND created_at >= '${startOfDay}' AND created_at <= '${endOfDay}' AND amount < 0 AND (status = 'successful' OR status = 'pending');`;
    } else {
      sqlQuery = `SELECT COALESCE(SUM(amount),0) AS total from wallet_transactions WHERE from_account_number = '${accountNumber}' AND amount < 0 AND (status = 'successful' OR status = 'pending')`;
    }

    const resp = await this.walletTransactionRepo.sequelizeInstance.query(sqlQuery);
    const sumTotal = resp[0] as [{ total: number }];

    return Math.abs(Number(sumTotal[0].total));
  }

  private async walletTxToRepresentation(
    tx: WalletTransactionModel
  ): Promise<WalletTransactionRepresentation> {
    let fromWallet:
      | {
          id: string;
          accountNumber: string;
          name: string;
        }
      | undefined = undefined;

    let toWallet:
      | {
          id: string;
          accountNumber: string;
          name: string;
        }
      | undefined = undefined;

    if (tx.dataValues.fromAccountNumber) {
      const wallet = await this.walletRepo.findOne({
        where: {
          accountNumber: tx.dataValues.fromAccountNumber,
        },
      });

      if (wallet) {
        fromWallet = {
          id: wallet.dataValues.id,
          accountNumber: wallet.dataValues.accountNumber,
          name: wallet.dataValues.accountName,
        };
      }
    }

    if (
      tx.dataValues.toAccountNumber &&
      tx.dataValues.type === WalletTransactionType.INTERNAL
    ) {
      const wallet = await this.walletRepo.findOne({
        where: {
          accountNumber: tx.dataValues.toAccountNumber,
        },
      });

      if (wallet) {
        toWallet = {
          id: wallet.dataValues.id,
          accountNumber: wallet.dataValues.accountNumber,
          name: wallet.dataValues.accountName,
        };
      }
    }

    if (
      tx.dataValues.toAccountNumber &&
      tx.dataValues.type === WalletTransactionType.EXTERNAL
    ) {
      const walletProvider = await this.walletProviderLinkRepo.findOne({
        where: {
          providerAccountNumber: tx.dataValues.toAccountNumber,
        },
      });

      if (walletProvider) {
        const wallet = await this.walletProviderLinkRepo.findOne({
          where: {
            accountNumber: walletProvider.dataValues.accountNumber,
          },
        });

        if (wallet) {
          toWallet = {
            id: wallet.dataValues.id,
            accountNumber: wallet.dataValues.accountNumber,
            name: wallet.dataValues.accountName,
          };
        }
      }
    }

    return {
      id: tx.dataValues.id,
      amount: tx.dataValues.amount,
      type: tx.dataValues.type,
      memo: tx.dataValues.memo,
      createdAt: new Date(Number(tx.dataValues.createdAt)).toString(),
      paymentMethod: tx.dataValues.paymentMethod,
      status: tx.dataValues.status,
      toAccount: toWallet,
      fromAccount: fromWallet,
      customerName: tx.dataValues.customerName,
      clientRef: tx.dataValues.clientRef,
      chargeTxId: tx.dataValues.chargeTxId,
      organizationId: tx.organizationId,
      shortTxRef: tx.shortTxRef,
      reversedTxId: tx.reversedTxId,
      callbackMetaData: tx.callbackMetaData,
      txMetaData: tx.txMetaData,
      sessionId: tx.sessionId,
      attachmentUrl: tx.attachmentUrl,
      comment: tx.comment,
      category: tx.category,
    };
  }

  private async uploadFileToSupabase(file: Express.Multer.File) {
    const clientInstance = this.supabaseFileUploadService.getClientInstance();

    const getBucket = await clientInstance.storage.getBucket(
      WALLET_TRANSACTION_BUCKET_NAME,
    );
    if (getBucket.data == null) {
      await clientInstance.storage.createBucket(WALLET_TRANSACTION_BUCKET_NAME, {
        public: true,
      });
    }
    const fileExtension = extname(file.originalname);
    const response = await this.supabaseFileUploadService.uploadFile({
      bucketName: WALLET_TRANSACTION_BUCKET_NAME,
      contentType: file.mimetype,
      fileExtension,
      filePath: file.path,
      storagePath: WALLET_TRANSACTION_ATTACHMENTS,
    });
    return { url: response.url };
  }
}
