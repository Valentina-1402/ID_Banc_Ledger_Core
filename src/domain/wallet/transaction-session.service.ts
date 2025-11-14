import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import TransactionSessionModel from 'src/core/database/models/transaction-session.model';
import { NfcCardsRepository } from 'src/core/database/repositories/nfc-cards.repo';
import { TransactionSessionRepository } from 'src/core/database/repositories/transaction-session.repo';
import { WalletProviderLinksRepository } from 'src/core/database/repositories/wallet-provider-links.repo';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { AppInputException } from 'src/core/exceptions';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import { StringUtil } from 'src/core/utils/string-util';

@Injectable()
export class TransactionSessionService {
  constructor(
    @Inject(APP_REPOSITORIES.TRANSACTION_SESSION)
    private readonly transactionSessionRepo: TransactionSessionRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(APP_REPOSITORIES.WALLET_PROVIDER_LINKS)
    private readonly walletProviderLinksRepo: WalletProviderLinksRepository,
    @Inject(APP_REPOSITORIES.NFC_CARD)
    private readonly nfcCardRepo: NfcCardsRepository,

    // private readonly walletService: WalletService,
  ) {}

  async generateTransactionSession(params: {
    accountNumberOrCardPan: string;
    description?: string;
  }): Promise<TransactionSessionModel> {
    const existingSession = await this.transactionSessionRepo.findOne({
        where: {
            sessionEntity: params.accountNumberOrCardPan,
        },
        order: [['createdAt', 'DESC']]
    });

    if(existingSession) {
      const tim = Number(existingSession.createdAt);
      const now = new Date().getTime();
      const diff = Math.abs(now - tim) / 1000; // in seconds

      if(diff < 60) {
        throw new AppInputException('Transaction session can only be generated once every minute for this account number or card pan')
      }
    }
  
    if(StringUtil.isValidAccountNumber(params.accountNumberOrCardPan)) {
        const wallet = await this.walletRepo.findOne({
            where: {
                accountNumber: params.accountNumberOrCardPan,
            }
        })

        if(!wallet) {
            const providerWallet = await this.walletProviderLinksRepo.findOne({
                where: {
                  providerAccountNumber: params.accountNumberOrCardPan,
                }
            })

            if(!providerWallet) {
                throw new AppInputException('Invalid account number or card pan')
            }
        }
    } else {
        const card = await this.nfcCardRepo.findOne({            
            where: {
                pan: params.accountNumberOrCardPan,
            }
        })

        if(!card) {
            throw new AppInputException('Invalid account number or card pan')
        }
    }

    const sessionId = this.generateSessionId();
    let sessionIdExists = true;

    while(sessionIdExists) {
        const existingSession = await this.transactionSessionRepo.findOne({
            where: {
                sessionId: sessionId,
            }
        })

        if(!existingSession) {
            sessionIdExists = false;
            break
        }
    }

    const transactionSession = await this.transactionSessionRepo.create({
        sessionEntity: params.accountNumberOrCardPan,
        sessionId,
      description: params.description,
    });

    return transactionSession;
  }

  async listTransactionSessions(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<TransactionSessionModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.transactionSessionRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize, // TODO: add limit to query
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.transactionSessionRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize, // TODO: add limit to query
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async validateSessionId(params: {
    entityId: string;
    sessionId: string;
  }): Promise<void> {
    const transactionSession = await this.transactionSessionRepo.findOne({
        where: {
                sessionEntity: params.entityId,
                sessionId: params.sessionId,
                // isClosed: false,
            }
        }
    );

    if (!transactionSession) {
      throw new AppInputException('Invalid transaction session ID');
    }

    if(transactionSession.isClosed) {
      throw new AppInputException('Transaction session is closed already');
    }
  }

  async getTransactionSessionById(params: {
    transactionSessionId: string;
  }): Promise<TransactionSessionModel> {
    const transactionSession = await this.transactionSessionRepo.findByPk(
      params.transactionSessionId,
    );

    if (!transactionSession) {
      throw new AppInputException('Invalid transaction session ID');
    }

    return transactionSession;
  }

  async closeSession(params: {
    sessionId: string;
  }): Promise<void> {
    const transactionSession = await this.transactionSessionRepo.findOne(
      {
        where: {
          sessionId: params.sessionId,
        },
      }
    );

    if (!transactionSession) {
      throw new AppInputException('Invalid transaction session ID');
    }

    if (transactionSession.isClosed) {
      throw new AppInputException('Transaction session is already closed');
    }

    transactionSession.isClosed = true;

    await transactionSession.save();

  }

  async deleteTransactionSession(params: {
    transactionSessionId: string;
  }): Promise<void> {
    const transactionSession = await this.transactionSessionRepo.findByPk(
      params.transactionSessionId,
    );

    if (!transactionSession) {
      throw new AppInputException('Invalid transaction session ID');
    }

    await transactionSession.destroy();
  }

  private generateSessionId(): string {
    const timeStamp = new Date().getTime().toString();
    const randomStr = StringUtil.generateRandomDigits(32 - timeStamp.length);
    const sessionId = `${timeStamp}${randomStr}`;

    return sessionId;
  }
}
