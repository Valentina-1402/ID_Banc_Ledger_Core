/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ExportDateRangeDto } from '../dto/index.dto';
import { APP_REPOSITORIES } from 'src/core/constants';
import { LittleAppUserRepository } from 'src/core/database/repositories/little/little-app-user.repo';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { AppInputException } from 'src/core/exceptions';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { json2csv } from 'json-2-csv';
import fs from 'fs';
import { JournalType } from 'src/core/types/enums';

@Injectable()
export class LittleExportService {
  private logger = new Logger(LittleExportService.name);
  constructor(
    @Inject(APP_REPOSITORIES.LITTLE_APP_USER)
    private readonly littleUserRepo: LittleAppUserRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    private readonly walletService: WalletService,
  ) {}
  /**
     * 
    Data for students who haven't transacted or have a zero balance on Little.
    Data for students who haven't transacted in a while on Little.
     */
  async zeroBalanceStudents(params: ExportDateRangeDto) {
    const { startDate, endDate } = this.getDateRange(params);
    const createdAt = this.getCreatedAtString(startDate, endDate);
    const [students] = await this.littleUserRepo.sequelizeInstance.query(
      `SELECT id, created_at, user_id, family_id, organization_id FROM little_app_users WHERE status = 'active' AND user_role = 'child' AND ${createdAt}`,
    );
    const parents: any = {};
    const zeroBalances: any[] = [];
    const dateCalled = new Date();
    let dataIndex = 0;
    this.logger.log(`Total records: ${students.length}`);

    const zeroFile = 'zero-balance.json';
    const file = fs.readFileSync(zeroFile, 'utf-8');
    const studentRecords: any = JSON.parse(file);

    const pushDataToStudentRecords = async (
      littleUser: any,
      wallet: any,
      balance: any,
    ) => {
      if (!parents[littleUser.family_id]) {
        // this.logger.log('Attempting: Fetch little parent.');
        const [littleParent] =
          await this.littleUserRepo.sequelizeInstance.query(
            `SELECT user_id FROM little_app_users WHERE family_id = '${littleUser.family_id}' AND status = 'active' AND user_role = 'parent'`,
          );
        if (!littleParent) parents[littleUser.family_id] = null;
        const littleParentUser: any = littleParent[0];
        const [parentUser] = await this.littleUserRepo.sequelizeInstance.query(
          `SELECT first_name, middle_name, last_name, email_address, phone_number FROM users WHERE id = '${littleParentUser.user_id}'`,
        );
        parents[littleUser.family_id] = parentUser[0];
      }
      const parent = parents[littleUser.family_id];
      const accountDate = new Date();
      accountDate.setTime(Number(littleUser.created_at));
      const payload = {
        accountDate: accountDate.toISOString(),
        accountName: wallet.accountName,
        accountNumber: wallet.accountNumber,
        parentPhone: parent.phone_number,
        parentEmail: parent.email_address,
        parentName: `${parent.first_name} ${parent.middle_name ?? ''} ${
          parent.last_name ?? ''
        }`,
        accountBalance: new Intl.NumberFormat().format(balance),
        accountStatus: balance > 0 ? 'Funded' : 'Not Funded',
        dateCalled: dateCalled.toISOString(),
      };
      studentRecords[littleUser.id] = payload;
    };

    if (students.length > 0) {
      for (const student of students) {
        const littleUser: any = student;
        console.log(`(${dataIndex})/(${students.length})`);
        if (Object.keys(studentRecords).indexOf(littleUser.id) < 0) {
          const [littleWallet] =
            await this.littleUserRepo.sequelizeInstance.query(
              `SELECT wallet_id FROM little_app_wallets WHERE little_user_id = '${littleUser.id}'`,
            );
          const littleUserWallet: any = littleWallet[0];
          // const [walletInfo] = await this.littleUserRepo.sequelizeInstance.query(
          //   `SELECT ledger_account_number FROM wallets WHERE id = '${littleUserWallet.wallet_id}'`,
          // );
          // const wallet = await this.walletService.getUserAccountByWalletId(
          //   littleUserWallet.wallet_id,
          // );
          if (littleUserWallet) {
            const wallet = await this.getAccountBalance(
              littleUserWallet.wallet_id,
            );
            const balance = Number(wallet.balance);
            studentRecords[littleUser.id] = null;
            if (balance < 1) {
              this.logger.log(wallet);
              await pushDataToStudentRecords(littleUser, wallet, balance);
            } else {
              const [transacted] =
                await this.littleUserRepo.sequelizeInstance.query(
                  `SELECT id FROM wallet_transactions WHERE from_account_number = '${wallet.accountNumber}' or to_account_number = '${wallet.accountNumber}'`,
                );
              if (transacted.length == 0) {
                await pushDataToStudentRecords(littleUser, wallet, balance);
              }
            }
          } else {
            studentRecords[littleUser.id] = null;
          }
          fs.writeFileSync(
            zeroFile,
            JSON.stringify(studentRecords, null, '\t'),
            {
              flag: 'w+',
              encoding: 'utf-8',
            },
          );
        }
        dataIndex++;
      }
    }

    Object.values(studentRecords).map((data: any) => {
      if (data != null) {
        zeroBalances.push(data);
      }
    });
    if (zeroBalances.length > 0) {
      this.logger.log('Converting to CSV');
      const csvData = json2csv(zeroBalances);
      const fileName = 'zero-balance-students-' + Date.now() + '.csv';
      fs.writeFile(fileName, csvData, () => {
        this.logger.log('File extract completed.');
      });
    }
    return {
      total: zeroBalances.length,
    };
  }

  // Data for inactive children on Little.

  // helper nethod to handle date range.
  private getDateRange(query: { startDate: string; endDate: string }) {
    const startDate = new Date(query.startDate.trim());
    const endDate = new Date(query.endDate.trim());
    endDate.setDate(endDate.getDate() + 1);

    if (startDate && endDate) {
      if (isNaN(startDate.getTime()))
        throw new AppInputException('Invalid Start date');
      if (isNaN(endDate.getTime()))
        throw new AppInputException('Invalid End date');
      if (endDate < startDate)
        throw new AppInputException(
          'Start date must be greater than end date.',
        );

      return { startDate, endDate };
    } else {
      throw new AppInputException(
        'Invalid start and end date. Please format date properly and try again. Eg. MM/DD/YYYY',
      );
    }
  }

  // created at helper method
  private getCreatedAtString(startDate: Date, endDate: Date) {
    return `(created_at >= ${startDate.getTime()} and created_at <= ${endDate.getTime()})`;
  }

  // Doing this because the builder way takes longer time to fetch just the balance.
  private async getAccountBalance(walletId: string) {
    let balance = 0;
    let trueBalance = 0;
    const walletInformation: any = { accountName: '', accountNumber: '' };
    const [walletInfo] = await this.littleUserRepo.sequelizeInstance.query(
      `SELECT ledger_account_number, account_number, account_name FROM wallets WHERE id = '${walletId}'`,
    );

    if (walletInfo.length > 0) {
      const ledger: any = walletInfo[0];
      walletInformation.accountName = ledger.account_name;
      walletInformation.accountNumber = ledger.account_number;
      const [ledgerInfo] = await this.littleUserRepo.sequelizeInstance.query(
        `SELECT current_active_block_id FROM ledger_accounts WHERE account_number = '${ledger.ledger_account_number}'`,
      );
      if (ledgerInfo.length > 0) {
        const ledgerBlock: any = ledgerInfo[0];
        const [activeBlock] = await this.littleUserRepo.sequelizeInstance.query(
          `SELECT id FROM account_blocks WHERE id = '${ledgerBlock.current_active_block_id}'`,
        );
        if (activeBlock.length > 0) {
          const block: any = activeBlock[0];
          const [blockEntries] =
            await this.littleUserRepo.sequelizeInstance.query(
              `SELECT type, amount FROM journal_entries WHERE block_id = '${block.id}'`,
            );

          if (blockEntries.length > 0) {
            for (const _entry of blockEntries) {
              const entry: any = _entry;
              if (entry.type === JournalType.DEBIT) {
                balance -= entry.amount;
              } else {
                balance += entry.amount;
              }
            }
          }
        }
      }
      const pendingBalance = await this.walletService.getPendingBalance(
        ledger.account_number,
      );

      trueBalance = Number(balance);

      if (pendingBalance < 0) {
        trueBalance = pendingBalance;
        if (balance) {
          trueBalance = Number(balance) - Math.abs(pendingBalance);
        }
      }
    }

    return {
      balance: trueBalance,
      ...walletInformation,
    };
  }
}
