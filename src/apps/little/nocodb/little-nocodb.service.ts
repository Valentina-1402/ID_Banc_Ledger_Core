import { Injectable, Logger } from '@nestjs/common';
import { Sequelize } from 'sequelize';
import { WalletTransactionStatus } from 'src/core/types/enums';
import {
  LITTLE_APP_USER_ROLE,
  LITTLE_APP_WALLET_TYPE,
} from 'src/core/types/enums/little.app.enums';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { ExportInactiveWalletsDto } from './dto/nocodb.dto';
import { ChatService } from 'src/domain/notification/chat/chat.service';
import { json2csv } from 'json-2-csv';
import fs from 'fs';

@Injectable()
export class LittleNocoDbService {
  private logger = new Logger(LittleNocoDbService.name);
  private schoolableFinance: any;
  private schoolableV2: any;
  private schoolableV3: any;
  constructor(
    private readonly walletService: WalletService,
    private readonly chatService: ChatService,
  ) {
    this.schoolableFinance = new Sequelize({
      database: 'schoolable_finance',
      username: 'schoolable',
      password: 'PUxl0kd59NWwqMHt',
      host: '65.21.243.179',
      port: 5432,
      dialect: 'postgres',
    });
    this.schoolableV2 = new Sequelize({
      database: 'postgres',
      username: 'postgres.zeqbthpjupsrvxexgfja',
      password: 'wRAOaPVZL4xmmBds',
      host: 'aws-0-eu-central-1.pooler.supabase.com',
      port: 5432,
      dialect: 'postgres',
    });
    this.schoolableV3 = new Sequelize({
      database: 'schoolable',
      username: 'postgres',
      password: 'fFkcg0L4mMciQgSFKYSJECEQQVmqmjnS',
      host: '5.78.80.165',
      port: 5432,
      dialect: 'postgres',
    });
  }

  async exportInactiveWallets() {
    const dateCreated = new Date('01/01/2024');
    const today = new Date();
    const notTransacted: any = [];

    setTimeout(async () => {
      try {
        const [wallets] = await this.schoolableFinance.query(
          `SELECT * FROM wallets WHERE (created_at >= ${dateCreated.getTime()} AND created_at <= ${today.getTime()}) AND type = 2 AND status = 2 ORDER BY created_at ASC`,
        );

        // const records = [];

        for (const row of wallets) {
          const wallet: any = row;
          const [recordInv2] = await this.schoolableFinance.query(
            `SELECT id FROM inactive_v2_v3_wallets WHERE id = '${wallet.id}'`,
          );

          if (recordInv2.length == 0) {
            const [transactions] = await this.schoolableFinance.query(
              `SELECT id FROM wallet_transactions WHERE (outflow_wallets_id = '${wallet.id}' OR inflow_wallets_id = '${wallet.id}') AND status = 2`,
            );
            if (transactions.length == 0) {
              const [studentWallet] = await this.schoolableV3.query(
                `SELECT owner_id, account_number FROM wallets WHERE account_number = '${wallet.account_number}'`,
              );
              let parentUserInfo: any = {};
              const littleWallet: any = studentWallet[0];
              if (littleWallet) {
                const [getLittleUser] = await this.schoolableV3.query(
                  `SELECT family_id FROM little_app_users WHERE user_id = '${littleWallet.owner_id}'`,
                );
                const littleUser: any = getLittleUser[0];
                if (littleUser) {
                  const [getParentUser] = await this.schoolableV3.query(
                    `SELECT user_id FROM little_app_users WHERE family_id = '${littleUser.family_id}' AND user_role = '${LITTLE_APP_USER_ROLE.PARENT}'`,
                  );
                  const parentUser: any = getParentUser[0];
                  const [getParentUserInfo] = await this.schoolableV3.query(
                    `SELECT * FROM users WHERE id = '${parentUser.user_id}'`,
                  );
                  parentUserInfo = getParentUserInfo[0];
                }
              }
              const dateCreated = new Date();
              dateCreated.setTime(Number(wallet.created_at));
              const payload = {
                recordId: wallet.id,
                dateCreated: wallet.created_at,
                accountName: wallet.tag,
                accountNumber: wallet.account_number,
                parentPhoneNumber: wallet.phone_number,
                parentEmail: parentUserInfo.email_address ?? '',
                parentFirstName: parentUserInfo.first_name ?? '',
                parentLastName: parentUserInfo.last_name ?? '',
                balance: wallet.balance,
                transacted: false,
              };

              await this.schoolableFinance.query(
                `INSERT INTO inactive_v2_v3_wallets VALUES 
                (
                '${payload.recordId}',
                ${payload.dateCreated}, 
                '${payload.accountName}', 
                '${payload.accountNumber}',
                '${payload.parentPhoneNumber}',
                '${payload.parentEmail}',
                '${payload.parentFirstName}',
                '${payload.parentLastName}',
                ${payload.balance},
                ${payload.transacted})`,
              );
            }
          }
          break;
        }

        const afterApril29th = new Date('06/13/2024');

        const [v3wallets] = await this.schoolableV3.query(
          `SELECT * FROM little_app_wallets WHERE (created_at >= ${afterApril29th.getTime()} AND created_at <= ${today.getTime()}) AND type = '${
            LITTLE_APP_WALLET_TYPE.CHILD_SPEND_WALLET
          }' ORDER BY created_at ASC`,
        );

        if (v3wallets.length > 0) {
          for (const row of v3wallets) {
            const wallet: any = row;
            const [recordInv2] = await this.schoolableFinance.query(
              `SELECT id FROM inactive_v2_v3_wallets WHERE id = '${wallet.id}'`,
            );

            if (recordInv2.length == 0) {
              const walletInfo =
                await this.walletService.getUserAccountByWalletId(
                  wallet.wallet_id,
                );
              const [studentWalletArray] = await this.schoolableV3.query(
                `SELECT * FROM wallets WHERE id = '${wallet.wallet_id}'`,
              );
              const studentWallet: any = studentWalletArray[0];
              const [walletTransactions] = await this.schoolableV3.query(
                `SELECT * FROM wallet_transactions WHERE (from_account_number = '${studentWallet.account_number}' OR to_account_number = '${studentWallet.account_number}') AND status = '${WalletTransactionStatus.SUCCESSFUL}'`,
              );
              if (walletTransactions.length == 0) {
                const [getLittleUser] = await this.schoolableV3.query(
                  `SELECT family_id FROM little_app_users WHERE user_id = '${studentWallet.owner_id}'`,
                );
                const littleUser: any = getLittleUser[0];
                let parentUserInfo: any = {};
                if (littleUser) {
                  const [getParentUser] = await this.schoolableV3.query(
                    `SELECT user_id FROM little_app_users WHERE family_id = '${littleUser.family_id}' AND user_role = '${LITTLE_APP_USER_ROLE.PARENT}'`,
                  );
                  const parentUser: any = getParentUser[0];
                  const [getParentUserInfo] = await this.schoolableV3.query(
                    `SELECT * FROM users WHERE id = '${parentUser.user_id}'`,
                  );
                  parentUserInfo = getParentUserInfo[0];
                }
                const dateCreated = new Date();
                dateCreated.setTime(Number(wallet.created_at));
                const payload = {
                  dateCreated: dateCreated.toDateString(),
                  accountName: studentWallet.account_name,
                  accountNumber: studentWallet.account_number,
                  parentPhoneNumber: parentUserInfo.phone_number,
                  parentEmail: parentUserInfo.email_address,
                  parentFirstName: parentUserInfo.first_name,
                  parentLastName: parentUserInfo.last_name,
                  balance: walletInfo.balance,
                  transacted: false,
                };

                await this.schoolableFinance.query(
                  `INSERT INTO inactive_v2_v3_wallets VALUES 
                  (
                  '${wallet.id}',
                  ${wallet.created_at}, 
                  '${payload.accountName.replace(/[\']+/g, '')}',
                  '${payload.accountNumber}',
                  '${payload.parentPhoneNumber}',
                  '${payload.parentEmail}',
                  '${payload.parentFirstName.replace(/[\']+/g, '')}',
                  '${payload.parentLastName.replace(/[\']+/g, '')}',
                  ${payload.balance},
                  ${payload.transacted})`,
                );
              }
            } else {
              const walletInfo =
                await this.walletService.getUserAccountByWalletId(
                  wallet.wallet_id,
                );
              await this.schoolableFinance.query(
                `UPDATE inactive_v2_v3_wallets SET balance = ${walletInfo.balance} WHERE id = '${wallet.id}'`,
              );
            }
            break;
          }
        }

        this.logger.verbose('Data extracted successfully.');

        const [records] = await this.schoolableFinance.query(
          `SELECT * FROM inactive_v2_v3_wallets`,
        );
        records.forEach((row: any) => {
          const dateCreated = new Date();
          dateCreated.setTime(Number(row.date_created));
          const payload = {
            dateCreated: dateCreated.toDateString(),
            accountName: row.account_name,
            accountNumber: row.account_number,
            parentPhoneNumber: row.parent_phone_number,
            parentEmail: row.parent_email,
            parentFirstName: row.parent_first_name,
            parentLastName: row.parent_last_name,
            balance: row.balance,
            transacted: row.transacted,
          };
          notTransacted.push(payload);
        });
        const csvData = json2csv(notTransacted);
        const fileName = 'nocodb_' + Date.now() + '.csv';
        fs.writeFile(fileName, csvData, () => {
          this.logger.log('File extract completed.');
        });
      } catch (e) {
        // notify
        this.logger.error(e);

        // const csvData = json2csv(notTransacted);
        // const fileName = 'nocodb_' + Date.now() + '.csv';
        // fs.writeFile(fileName, csvData, () => {
        //   this.logger.log('File extract completed when error was triggered.');
        // });
      }
    }, 1000);

    return "Operation started. You'll be notified via whatsapp.";
  }

  async exportTransactedInJanuaryAndNotSinceMarch() {
    const dateStarted = new Date('01/01/2024');
    const dateEnded = new Date('01/31/2024');
    const transactedInJan: any = {};

    setTimeout(async () => {
      try {
        const [wallets] = await this.schoolableFinance.query(
          `SELECT * FROM wallets WHERE type = 2 AND status = 2 ORDER BY created_at ASC`,
        );
        console.log(wallets.length);
        const [transactions] = await this.schoolableFinance.query(
          `SELECT * FROM wallet_transactions WHERE (created_at >= ${dateStarted.getTime()} AND created_at <= ${dateEnded.getTime()}) AND type != 1 AND status = 2`,
        );
        console.log(transactions.length);
        if (transactions.length > 0) {
          for (const transaction of transactions) {
            const walletTransacted = wallets.find(
              (row: any) => row.id == transaction.outflow_wallets_id,
            );
            if (walletTransacted)
              transactedInJan[transaction.outflow_wallets_id] =
                walletTransacted;
          }
        }
        console.log(Object.values(transactedInJan).length);
        const notTransactedSinceMarch: any = {};
        if (Object.values(transactedInJan).length > 0 || true) {
          const startDateMarch = new Date('03/01/2024');
          const endDate = new Date();

          const [marchTransactions] = await this.schoolableFinance.query(
            `SELECT * FROM wallet_transactions WHERE (created_at >= ${startDateMarch.getTime()} AND created_at <= ${endDate.getTime()}) AND type != 1 AND status = 2`,
          );

          console.log('March Transaction: ', marchTransactions.length);

          const updatedWallets = Object.values(transactedInJan);
          if (marchTransactions.length > 0) {
            updatedWallets.forEach((wallet: any) => {
              const walletTransacted = marchTransactions.find(
                (row: any) => row.outflow_wallets_id == wallet.id,
              );
              if (!walletTransacted)
                notTransactedSinceMarch[wallet.id] = wallet;
            });
          }

          console.log(
            'Unbanked: ',
            Object.values(notTransactedSinceMarch).length,
          );

          const walletsToExport: any = Object.values(notTransactedSinceMarch);
          for (const wallet of walletsToExport) {
            const [recordInv2] = await this.schoolableFinance.query(
              `SELECT id FROM inactive_v2_wallets WHERE id = '${wallet.id}'`,
            );

            if (recordInv2.length == 0) {
              const walletInfo =
                await this.walletService.getUserAccountByWalletId(wallet.id);

              const [studentWallet] = await this.schoolableV3.query(
                `SELECT owner_id, account_number FROM wallets WHERE account_number = '${wallet.account_number}'`,
              );
              let parentUserInfo: any = {};
              const littleWallet: any = studentWallet[0];
              if (littleWallet) {
                const [getLittleUser] = await this.schoolableV3.query(
                  `SELECT family_id FROM little_app_users WHERE user_id = '${littleWallet.owner_id}'`,
                );
                const littleUser: any = getLittleUser[0];
                if (littleUser) {
                  const [getParentUser] = await this.schoolableV3.query(
                    `SELECT user_id FROM little_app_users WHERE family_id = '${littleUser.family_id}' AND user_role = '${LITTLE_APP_USER_ROLE.PARENT}'`,
                  );
                  const parentUser: any = getParentUser[0];
                  const [getParentUserInfo] = await this.schoolableV3.query(
                    `SELECT * FROM users WHERE id = '${parentUser.user_id}'`,
                  );
                  parentUserInfo = getParentUserInfo[0];
                }
              }
              const dateCreated = new Date();
              dateCreated.setTime(Number(wallet.created_at));
              const payload = {
                recordId: wallet.id,
                dateCreated: wallet.created_at,
                accountName: wallet.tag,
                accountNumber: wallet.account_number,
                parentPhoneNumber: wallet.phone_number,
                parentEmail: parentUserInfo.email_address ?? '',
                parentFirstName: parentUserInfo.first_name ?? '',
                parentLastName: parentUserInfo.last_name ?? '',
                balance: walletInfo.balance ?? wallet.balance,
                transacted: false,
              };

              await this.schoolableFinance.query(
                `INSERT INTO inactive_v2_wallets VALUES 
                (
                '${payload.recordId}',
                ${payload.dateCreated}, 
                '${payload.accountName.replace(/[\']+/g, '')}',
                '${payload.accountNumber}',
                '${payload.parentPhoneNumber}',
                '${payload.parentEmail}',
                '${payload.parentFirstName.replace(/[\']+/g, '')}',
                '${payload.parentLastName.replace(/[\']+/g, '')}',
                ${payload.balance},
                ${payload.transacted})`,
              );
            }
          }

          this.logger.verbose('Data extracted successfully.');

          const [records] = await this.schoolableFinance.query(
            `SELECT * FROM inactive_v2_wallets`,
          );
          const notTransacted: any = [];
          records.forEach((row: any) => {
            const dateCreated = new Date();
            dateCreated.setTime(Number(row.date_created));
            const payload = {
              dateCreated: dateCreated.toDateString(),
              accountName: row.account_name,
              accountNumber: row.account_number,
              parentPhoneNumber: row.parent_phone_number,
              parentEmail: row.parent_email,
              parentFirstName: row.parent_first_name,
              parentLastName: row.parent_last_name,
              balance: row.balance,
              transacted: row.transacted,
            };
            notTransacted.push(payload);
          });
          const csvData = json2csv(notTransacted);
          const fileName = 'nocodb_v2_' + Date.now() + '.csv';
          fs.writeFile(fileName, csvData, () => {
            this.logger.log('File extract completed.');
          });
        }
      } catch (e) {
        console.log(e);
      }
    }, 1000);

    return 'Export started.';
  }
}
