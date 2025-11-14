import { Inject, Injectable } from '@nestjs/common';
import { customAlphabet } from 'nanoid';
// import ChartOfAccountModel from '../../../core/database/models/chart-of-account.model';
import { AppInputException } from '../../../core/exceptions';
import { LedgerAccountType } from '../../../core/types/enums';
import { ChartOfAccountRepository } from 'src/core/database/repositories/chart-of-account.repo';
import { APP_REPOSITORIES } from 'src/core/constants';

type CoaAccount = {
  id: string;
  accountNumber: string;
  name: string;
  type: LedgerAccountType;
  description: string;
};

@Injectable()
export class CoaService {
  constructor(
    @Inject(APP_REPOSITORIES.CHART_OF_ACCOUNT)
    private readonly chartOfAccountRepo: ChartOfAccountRepository,
  ) {}

  async createAccount(params: {
    type: LedgerAccountType;
    name: string;
    description?: string;
  }): Promise<{
    id: string;
    accountNumber: string;
  }> {
    const accountNumber = await this.generateAccountNumber(params.type);
    try {
      const account = await this.chartOfAccountRepo.create({
        type: params.type,
        name: params.name,
        accountNumber,
        description: params.description ?? params.name,
      });

      return {
        id: account.id,
        accountNumber,
      };
    } catch (e) {
      const account = await this.findByName(params.name);

      if (account) {
        return {
          id: account.id,
          accountNumber,
        };
      }

      throw e;
    }
  }

  async findByName(name: string): Promise<
    | {
        id: string;
        accountNumber: string;
        createdAt: string;
      }
    | undefined
  > {
    const account = await this.chartOfAccountRepo.findOne({
      where: {
        name,
      },
    });

    if (!account) return;

    return {
      id: account.dataValues.id,
      accountNumber: account.dataValues.accountNumber,
      createdAt: new Date(Number(account.dataValues.createdAt)).toISOString(),
    };
  }

  async findByAccountNumber(accountNumber: string): Promise<
    | {
        id: string;
        accountNumber: string;
        createdAt: string;
      }
    | undefined
  > {
    const account = await this.chartOfAccountRepo.findOne({
      where: {
        accountNumber,
      },
    });

    if (!account) return;

    return {
      id: account.dataValues.id,
      accountNumber: account.dataValues.accountNumber,
      createdAt: new Date(Number(account.dataValues.createdAt)).toISOString(),
    };
  }

  async listAccounts(): Promise<CoaAccount[]> {
    const account = await this.chartOfAccountRepo.findAll();

    return account.map((a) => a.dataValues);
  }

  private async generateAccountNumber(
    type: LedgerAccountType,
  ): Promise<string> {
    const accountPrefix = this.getAccountTypePrefix(type);
    const accountIdGenerator = customAlphabet('0123456789', 10);

    return `${accountPrefix}${accountIdGenerator()}`;
  }

  private getAccountTypePrefix(type: LedgerAccountType): string {
    switch (type) {
      case LedgerAccountType.ASSET:
        return '1';
      case LedgerAccountType.EQUITY:
        return '2';
      case LedgerAccountType.EXPENSIS:
        return '3';
      case LedgerAccountType.LIABILITY:
        return '4';
      case LedgerAccountType.REVENUE:
        return '5';
      default:
        throw new AppInputException('Invalid account type');
    }
  }
}
