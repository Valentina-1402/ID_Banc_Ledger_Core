/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { Inject, Injectable, Logger } from '@nestjs/common';
import { Op, Sequelize } from 'sequelize';
import { AppException, AppInputException } from 'src/core/exceptions';
import PDFDocument from 'pdfkit';
import fs from 'fs-extra';
// import { createPdf } from '@bigtechbro/nestjs-html-pdf';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import { StatementPdfGenerator } from './statement-pdf.generator';
import { QueryStatementWithRangeDto } from './dto/statement.dto';
import { APP_REPOSITORIES } from 'src/core/constants';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { FamilyMemberRepository } from 'src/core/database/repositories/family/family-member.repo';
import { FamilyUserTypesRepository } from 'src/core/database/repositories/family/family-user-types.repo';
import { WalletService } from '../wallet/wallet.service';
import { WalletTransactionRepository } from 'src/core/database/repositories/wallet-transaction.repo';
import { JournalType, WalletTransactionStatus } from 'src/core/types/enums';
import { ChatService } from '../notification/chat/chat.service';
import { EmailService } from '../notification/email/email.service';
import { LittleMonthlyStatementRepository } from 'src/core/database/repositories/little/little-app-monthly-statement.repo';
import { SchoolablePaySchoolRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-schools.repo';
import { WalletProviderLinksRepository } from 'src/core/database/repositories/wallet-provider-links.repo';

export type StatementGenerateOptions = {
  imagePath?: string;
  title?: string;
}

@Injectable()
export class StatementService {
  private logger = new Logger(StatementService.name);
  private schoolableFinance;
  private schoolableV2;
  // private replicaV3;
  private readonly bucketName = 'statements';
  private readonly bucketStoragePath = 'pdf';
  constructor(
    private readonly supabaseUploadService: SupabaseFileUploadService,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(APP_REPOSITORIES.FAMILY_MEMBER)
    private readonly familyMemberRepo: FamilyMemberRepository,
    @Inject(APP_REPOSITORIES.FAMILY_USER_TYPES)
    private readonly familyUserTypeRepo: FamilyUserTypesRepository,
    private readonly walletService: WalletService,
    @Inject(APP_REPOSITORIES.WALLET_TRANSACTION)
    private readonly walletTransactionRepo: WalletTransactionRepository,
    private readonly chatService: ChatService,
    private readonly emailService: EmailService,
    @Inject(APP_REPOSITORIES.LITTLE_APP_MONTHLY_STATEMENTS)
    private readonly littleStatementModel: LittleMonthlyStatementRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SCHOOLS)
    private readonly schoolRepo: SchoolablePaySchoolRepository,
    @Inject(APP_REPOSITORIES.WALLET_PROVIDER_LINKS)
    private readonly providerLinkRepo: WalletProviderLinksRepository,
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
    // this.replicaV3 = new Sequelize({
    //   database: 'schoolable',
    //   username: 'postgres',
    //   password: 'fFkcg0L4mMciQgSFKYSJECEQQVmqmjnS',
    //   host: '5.78.80.165',
    //   port: 5432,
    //   dialect: 'postgres',
    // });
  }

  async generateSingleStatementFromLittleTempWallet(accountNumber: string) {
    this.logger.log('Trying to fetch little temp wallet by account number.');
    try {
      const [result] = await this.schoolableV2.query(
        `SELECT * FROM temp_little_wallets WHERE account_number = '${accountNumber}'`,
      );

      if (result) {
        this.logger.log('Trying to get wallet with account number');
        const record: any = result[0];
        if (!record)
          throw new AppInputException(
            'Could not find statement for this account number on v2.',
          );
        const statementLink = record.link ?? null;
        const [wallet] = await this.schoolableFinance.query(
          `SELECT * FROM wallets WHERE account_number = '${accountNumber}'`,
        );
        if (wallet) {
          const walletRow: any = wallet[0];
          const startDate = new Date('03/01/2024');
          const [transactions] = await this.schoolableFinance.query(
            `SELECT * FROM wallet_transactions WHERE (outflow_wallets_id = '${
              walletRow.id
            }' OR inflow_wallets_id = '${
              walletRow.id
            }') AND status = 2 AND created_at >= ${startDate.getTime()} ORDER BY created_at ASC`,
          );

          walletRow.transactions = transactions;
          walletRow.totalDebits = 0;
          walletRow.transactions.forEach((row: any) => {
            if (row.outflow_wallets_id == walletRow.id)
              walletRow.totalDebits += Math.abs(row.amount) / 100;
          });
          walletRow.totalCredits = 0;
          transactions.forEach((row: any) => {
            if (row.inflow_wallets_id == walletRow.id)
              walletRow.totalCredits += Math.abs(row.amount) / 100;
          });
          record.wallet = walletRow;
        }

        const statementFileName = accountNumber + '_little_statement.pdf';

        // add temp transactions := manual debits.
        if (record.transactions.length > 0) {
          await Promise.all(
            record.transactions.map(async (row: any) => {
              const memo = 'Manual Debit ';
              if (row.reference) {
                try {
                  const [transaction] = await this.schoolableV2.query(
                    `SELECT * FROM wallet_transactions WHERE transaction_id = '${row.reference}'`,
                  );
                  if (transaction) {
                    const _record: any = transaction[0] ?? null;
                    if (_record !== null) {
                      record.amount = Number(_record.amount) * 100; // fix to align with others.
                      record.wallet.transactions.push(_record);
                      if (_record.outflow_wallets_id == record.wallet.id) {
                        record.wallet.totalDebits +=
                          Math.abs(_record.amount) / 100;
                      } else if (
                        _record.inflow_wallets_id == record.wallet.id
                      ) {
                        record.wallet.totalCredits +=
                          Math.abs(_record.amount) / 100;
                      }
                    }
                  }
                } catch (e) {
                  console.log(e, row);
                }
              } else {
                record.wallet.transactions.push({
                  amount: row.amount,
                  inflow_wallets_id: null,
                  memo,
                });

                record.wallet.totalDebits += Number(row.amount);

                if (row.chargeAmount) {
                  record.wallet.transactions.push({
                    amount: row.chargeAmount,
                    inflow_wallets_id: null,
                    memo: `Manual Debit Charge`,
                  });
                  record.wallet.totalDebits += Number(row.chargeAmount);
                }
              }
            }),
          );
        }

        const data = {
          title: `${record.wallet.tag} - Statement`,
          accountNumber,
          statementDate: new Date().toDateString(),
          name: record.wallet.tag,
          balance: record.wallet.balance,
          totalDebits: new Intl.NumberFormat().format(
            record.wallet.totalDebits,
          ),
          totalCredits: new Intl.NumberFormat().format(
            record.wallet.totalCredits,
          ),
          items: record.wallet.transactions.map((row: any) => {
            const dateCreated = new Date();
            if (row.created_at) dateCreated.setTime(row.created_at);
            return {
              amount:
                new Intl.NumberFormat().format(
                  row.created_at
                    ? Math.abs(row.amount) / 100
                    : Math.abs(row.amount),
                ) ?? 0,
              type:
                row.inflow_wallets_id == record.wallet.id ? 'CREDIT' : 'DEBIT',
              memo: row.memo ?? '',
              date: row.created_at ? dateCreated?.toDateString() : '',
              timestamp: row.created_at ? dateCreated.getTime() : Date.now(),
            };
          }),
        };

        const itemsTimestamp = data.items.map(
          (record: any) => record.timestamp,
        );
        itemsTimestamp.sort((a: number, b: number) => a - b);
        const newItems = itemsTimestamp.map((timestamp: number) => {
          const row = data.items.filter(
            (record: { timestamp: number }) => record.timestamp == timestamp,
          );
          return row.pop();
        });
        data.items = newItems;

        const doc = new PDFDocument({ size: 'A4' });
        doc.pipe(fs.createWriteStream(statementFileName));
        const generator = new StatementPdfGenerator();
        generator.generateHeader(doc, {});
        generator.generateStatementInformation(doc, {
          name: data.name,
          accountNumber: data.accountNumber,
          totalCredits: data.totalCredits,
          totalDebits: data.totalDebits,
        });
        generator.generateStatementTable(doc, {
          items: data.items,
        });
        doc.end();

        let urlUploaded = '';
        const clientInstance = this.supabaseUploadService.getClientInstance();

        this.logger.debug(
          `Checking if bucket called "${this.bucketName}" exists.`,
        );

        const getBucket = await clientInstance.storage.getBucket(
          this.bucketName,
        );

        if (getBucket.data == null) {
          this.logger.debug(`Creating a bucket called "${this.bucketName}"`);
          await clientInstance.storage.createBucket(this.bucketName, {
            public: true,
          });
        }

        if (statementLink != null) {
          // delete previous
          await clientInstance.storage
            .from(this.bucketName)
            .remove([statementFileName]);
        }

        const fileContent = await fs.readFile(statementFileName);

        this.logger.debug(
          `Started upload process to bucket called "${this.bucketName}"`,
        );
        const upload: any = await clientInstance.storage
          .from(this.bucketName)
          .upload(`/${statementFileName}`, fileContent, {
            contentType: 'application/pdf',
            upsert: true,
          });

        if (upload.data !== null) {
          this.logger.debug('Completed upload process to bucket');
          const url = clientInstance.storage
            .from(this.bucketName)
            .getPublicUrl(upload.data.path, {
              download: true,
            });

          await fs.unlink(statementFileName);
          urlUploaded = url.data.publicUrl;
        } else {
          this.logger.debug('Upload process failed.');
          this.logger.error(upload.error);
          await fs.unlink(statementFileName);
          return {
            link: '',
            error: upload.error,
            message: 'Upload process failed',
            totalDebits: record.wallet.totalDebits,
            totalCredits: record.wallet.totalCredits,
          };
        }

        return {
          link: urlUploaded ?? statementLink,
          totalDebits: record.wallet.totalDebits,
          totalCredits: record.wallet.totalCredits,
        };
      } else {
        this.logger.log('No record found!');
        return [];
      }
    } catch (e) {
      throw new AppException(e.message);
    }
  }

  async generateV2Statement(
    accountNumber: string,
    query: QueryStatementWithRangeDto,
  ) {
    const startDate = new Date(query.startDate.trim());
    const endDate = new Date(query.endDate.trim());
    endDate.setDate(endDate.getDate() + 1);
    const record: any = {};

    if (startDate && endDate) {
      if (isNaN(startDate.getTime()))
        throw new AppException('Invalid Start date');
      if (isNaN(endDate.getTime())) throw new AppException('Invalid End date');
      if (endDate < startDate)
        throw new AppInputException(
          'Start date must be greater than end date.',
        );
      this.logger.log('Trying to fetch wallet by account number.');

      const wallet = await this.walletRepo.findOne({
        where: {
          accountNumber,
        },
      });

      if (wallet) {
        let currentBalance: any = 0;
        const walletInfo = await this.walletService.getUserAccountByWalletId(
          wallet.id,
        );
        currentBalance = new Intl.NumberFormat().format(
          Number(walletInfo.balance),
        );

        const walletRow: any = wallet;
        const [transactions] = await this.schoolableFinance.query(
          `SELECT * FROM wallet_transactions WHERE (outflow_wallets_id = '${
            walletRow.id
          }' OR inflow_wallets_id = '${
            walletRow.id
          }') AND status = 2 AND (created_at >= ${startDate.getTime()} AND created_at <= ${endDate.getTime()}) ORDER BY created_at ASC`,
        );

        const [result] = await this.schoolableV2.query(
          `SELECT * FROM temp_little_wallets WHERE account_number = '${accountNumber}'`,
        );

        walletRow.transactions = transactions;
        const tempRecord: any = result[0];
        if (walletRow.transactions.length == 0)
          return {
            message: 'No transaction recorded.',
            link: '',
          };
        // sort memo
        walletRow.transactions.map((row: any) => {
          const type =
            row.inflow_wallets_id == walletRow.id ? 'CREDIT' : 'DEBIT';
          if (
            row.memo == '' &&
            (row.external_inflow_metadata || row.external_outflow_metadata)
          ) {
            if (type == 'DEBIT') {
              const memo =
                row.external_outflow_metadata.desc ??
                row.external_inflow_metadata.desc;

              const memoArray = memo.split('\n');
              row.memo = memoArray[0];
            } else {
              const memo =
                row.external_inflow_metadata.desc ??
                row.external_outflow_metadata.desc;
              const memoArray = memo.split('\n');
              row.memo = memoArray[0];
            }
          }
          if (type == 'CREDIT') {
            if (row.memo == null) {
              row.memo = 'External inflow to wallet / REF: ' + row.external_ref;
            }
          }
          return row;
        });
        const v2Dates: number[] = [];
        walletRow.transactions.forEach((row: any) => {
          const dateCreated = new Date();
          dateCreated.setTime(row.created_at);
          v2Dates.push(dateCreated.getTime());
        });
        v2Dates.sort((a: number, b: number) => a - b);
        const endingV2DateStamp: number | any = v2Dates.pop();
        const endingV2Date = new Date();
        endingV2Date.setTime(endingV2DateStamp);

        // check for tx- on v3
        if (walletRow.transactions.length > 0) {
          for (const v2Row of walletRow.transactions) {
            const checkV3 = await this.walletTransactionRepo.findOne({
              where: {
                clientRef: v2Row.id,
              },
            });
            if (checkV3) {
              v2Row['txRef'] = checkV3.shortTxRef;
            }
          }
        }

        const providerLink = await this.providerLinkRepo.findOne({
          where: {
            accountNumber,
          },
        });

        const transactionOrArray = [
          {
            fromAccountNumber: accountNumber,
          },
          {
            toAccountNumber: accountNumber,
          },
        ];

        if (providerLink) {
          transactionOrArray.push({
            toAccountNumber: providerLink.providerAccountNumber,
          });
        }

        // check v3
        const v3Transactions = await this.walletTransactionRepo.findAll({
          where: {
            [Op.or]: transactionOrArray,
            [Op.and]: {
              status: WalletTransactionStatus.SUCCESSFUL,
              createdAt: {
                [Op.gte]: startDate.getTime(),
                [Op.lte]: endDate.getTime(),
              },
            },
          },
          order: [['createdAt', 'ASC']],
        });

        if (v3Transactions.length > 0) {
          const transactionsFound: any = [];
          v3Transactions.forEach((row: any) => {
            const findDuplicate = walletRow.transactions.filter(
              (record: { id: string | undefined }) => {
                if (record.id == row.clientRef) {
                  return record;
                }
              },
            );
            if (!findDuplicate || findDuplicate.length == 0) {
              transactionsFound.push({
                outflow_wallets_id:
                  row.fromAccountNumber == accountNumber ? walletRow.id : null,
                inflow_wallets_id:
                  row.toAccountNumber == accountNumber ? walletRow.id : null,
                created_at: row['createdAt'] ?? row['created_at'],
                amount: row.amount,
                memo: row.memo,
                isV3: true,
                clientRef: row.clientRef,
                txRef: row.shortTxRef ?? '',
              });
            }
          });
          if (transactionsFound.length > 0) {
            transactionsFound.forEach((row: any) => {
              walletRow.transactions.push(row);
            });
          }
        }

        walletRow.totalDebits = 0;
        walletRow.transactions.forEach((row: any) => {
          if (row.outflow_wallets_id == walletRow.id) {
            let amount = Math.abs(row.amount);
            if (!row.isV3) amount = amount / 100;
            walletRow.totalDebits += amount;
          }
        });
        walletRow.totalCredits = 0;
        transactions.forEach((row: any) => {
          if (row.inflow_wallets_id == walletRow.id) {
            let amount = Math.abs(row.amount);
            if (!row.isV3) amount = amount / 100;
            walletRow.totalCredits += amount;
          }
        });

        if (tempRecord && tempRecord.transactions.length > 0) {
          await Promise.all(
            tempRecord.transactions.map(async (row: any) => {
              const memo = 'Manual Debit ';
              if (row.reference) {
                try {
                  const [transaction] = await this.schoolableV2.query(
                    `SELECT * FROM wallet_transactions WHERE transaction_id = '${row.reference}' and status = 'SUCCESSFUL_WALLET_TRANSACTION_STATUS'`,
                  );
                  if (transaction) {
                    const record: any = transaction[0] ?? null;

                    if (record !== null) {
                      record.amount = Number(record.amount) * 100; // fix to align with others.
                      // const
                      walletRow.transactions.push(record);
                      if (record.outflow_wallets_id == walletRow.id) {
                        walletRow.totalDebits += Math.abs(record.amount) / 100;
                      } else if (record.inflow_wallets_id == walletRow.id) {
                        walletRow.totalCredits += Math.abs(record.amount) / 100;
                      }
                    }
                  }
                } catch (e) {
                  console.log(e, row);
                }
              } else {
                walletRow.transactions.push({
                  id: row.id,
                  amount: row.amount,
                  inflow_wallets_id: null,
                  memo,
                });

                walletRow.totalDebits += Number(row.amount);

                if (row.chargeAmount) {
                  walletRow.transactions.push({
                    amount: row.chargeAmount,
                    inflow_wallets_id: null,
                    memo: `Manual Debit Charge`,
                    id: row.id,
                  });
                  walletRow.totalDebits += Number(row.chargeAmount);
                }
              }
            }),
          );
        }

        record.wallet = walletRow;

        const statementFileName =
          accountNumber + '_' + Date.now() + '_wallet_statement.pdf';

        // const uniqueRecords: any = {};
        // record.wallet.transactions.forEach((row: any) => {
        //   uniqueRecords[row.id] = row;
        // });

        // record.wallet.transactions = Object.values(uniqueRecords);

        const data = {
          title: `Wallet Statement`,
          accountNumber,
          statementDate: new Date().toDateString(),
          name: record.wallet.tag,
          balance: record.wallet.balance,
          totalDebits: new Intl.NumberFormat().format(
            record.wallet.totalDebits,
          ),
          totalCredits: new Intl.NumberFormat().format(
            record.wallet.totalCredits,
          ),
          items: record.wallet.transactions.map((row: any) => {
            const dateCreated = new Date();
            if (row.created_at) dateCreated.setTime(row.created_at);
            let amount = Math.abs(row.amount);
            if (!row.isV3 && row.created_at) amount = amount / 100;
            const memo =
              (row.memo ?? '') + (row.txRef ? ` / ${row.txRef}` : '');
            return {
              id: row.id,
              amount: new Intl.NumberFormat().format(amount) ?? 0,
              type:
                row.inflow_wallets_id == record.wallet.id ? 'CREDIT' : 'DEBIT',
              memo,
              date: row.created_at ? dateCreated?.toDateString() : '',
              timestamp: row.created_at ? dateCreated?.getTime() : Date.now(),
              clientRef: row.clientRef ?? null,
              txRef: row.txRef ?? '',
            };
          }),
        };
        const itemsTimestamp = data.items.map(
          (record: any) => record.timestamp,
        );
        itemsTimestamp.sort((a: number, b: number) => a - b);
        const newItems: any[] = [];
        itemsTimestamp.forEach((timestamp: any) => {
          const findItem = data.items.find((row: any) => {
            if (row.timestamp == timestamp) {
              if (row.clientRef !== null) {
                const foundLike = data.items.find(
                  (record: any) => record.id == row.clientRef,
                );
                if (!foundLike) return true;
              } else {
                return true;
              }
            }
          });
          if (findItem) newItems.push(findItem);
        });
        // data.items = newItems;
        // itemsTimestamp.forEach((timestamp: number) => {
        //   for (let index = 0; index < data.items.length; index++) {
        //     if (
        //       data.items[index].timestamp.toString() == timestamp.toString()
        //     ) {
        //       const current = data.items[index];
        //       const findOne = newItems.filter((row) => {
        //         if (row.id == current.id) {
        //           if (row.clientRef != null) {
        //             if (current.id != row.clientRef) return true;
        //           } else {
        //             return true;
        //           }
        //         }
        //       });
        //       if (findOne.length == 0) newItems.push(current);
        //       // newItems.push(current);
        //       break;
        //     }
        //   }
        // });
        data.items = newItems;

        const doc = new PDFDocument({ size: 'A4' });
        doc.pipe(fs.createWriteStream(statementFileName));
        const generator = new StatementPdfGenerator();
        generator.generateHeader(doc, {
          title: 'ACCOUNT STATEMENT',
        });
        endDate.setDate(endDate.getDate() - 1);
        generator.generateStatementInformation(doc, {
          name: data.name,
          accountNumber: data.accountNumber,
          totalCredits: data.totalCredits,
          totalDebits: data.totalDebits,
          statementDate: `${startDate.toDateString()} - ${endDate.toDateString()}`,
          currentBalance,
        });
        generator.generateStatementTable(doc, {
          items: data.items,
        });
        doc.end();

        const clientInstance = this.supabaseUploadService.getClientInstance();

        this.logger.debug(
          `Checking if bucket called "${this.bucketName}" exists.`,
        );

        const getBucket = await clientInstance.storage.getBucket(
          this.bucketName,
        );

        if (getBucket.data == null) {
          this.logger.debug(`Creating a bucket called "${this.bucketName}"`);
          await clientInstance.storage.createBucket(this.bucketName, {
            public: true,
          });
        }

        // const fileContent = await fs.readFile(statementFileName);

        this.logger.debug(
          `Started upload process to bucket called "${this.bucketName}"`,
        );
        // const upload: any = await clientInstance.storage
        //   .from(this.bucketName)
        //   .upload(`/${statementFileName}`, fileContent, {
        //     contentType: 'application/pdf',
        //     upsert: true,
        //   });

        const upload: any = await this.supabaseUploadService.uploadFile({
          bucketName: this.bucketName,
          contentType: 'application/pdf',
          fileExtension: 'pdf',
          filePath: statementFileName,
          storagePath: this.bucketStoragePath,
          option: { download: true },
        });

        if (upload.url !== null) {
          this.logger.debug('Completed upload process to bucket');

          await fs.unlink(statementFileName);
          return {
            link: upload.url ?? '',
            totalDebits: record.wallet.totalDebits,
            totalCredits: record.wallet.totalCredits,
          };
        } else {
          this.logger.debug('Upload process failed.');
          this.logger.error(upload.error);
          await fs.unlink(statementFileName);
          return {
            link: '',
            error: upload.error,
            message: 'Upload process failed',
            totalDebits: record.wallet.totalDebits,
            totalCredits: record.wallet.totalCredits,
          };
        }
      } else {
        return {
          message: 'No record found.',
          link: '',
        };
      }
    } else {
      throw new AppInputException(
        'Invalid start and end date. Please format date properly and try again. Eg. MM/DD/YYYY',
      );
    }
  }

  async generateOnlyV2Statement(
    accountNumber: string,
    query: QueryStatementWithRangeDto,
  ) {
    const startDate = new Date(query.startDate.trim());
    const endDate = new Date(query.endDate.trim());
    endDate.setDate(endDate.getDate() + 1);
    const record: any = {};

    if (startDate && endDate) {
      if (isNaN(startDate.getTime()))
        throw new AppException('Invalid Start date');
      if (isNaN(endDate.getTime())) throw new AppException('Invalid End date');
      if (endDate < startDate)
        throw new AppInputException(
          'Start date must be greater than end date.',
        );
      this.logger.log('Trying to fetch wallet by account number.');

      // const [result] = await this.schoolableV2.query(
      //   `SELECT * FROM temp_little_wallets WHERE account_number = '${accountNumber}'`,
      // );

      // const record: any = result[0];
      // if (!record)
      //   throw new AppInputException(
      //     'Could not find statement for this account number on v2.',
      //   );
      const [wallet] = await this.schoolableFinance.query(
        `SELECT * FROM wallets WHERE account_number = '${accountNumber}'`,
      );

      if (wallet) {
        let currentBalance: any = 0;
        const walletRow: any = wallet[0];
        const walletInfo = await this.walletService.getUserAccountByWalletId(
          walletRow.id,
        );
        currentBalance = new Intl.NumberFormat().format(
          Number(walletInfo.balance),
        );
        const [transactions] = await this.schoolableFinance.query(
          `SELECT * FROM wallet_transactions WHERE (outflow_wallets_id = '${
            walletRow.id
          }' OR inflow_wallets_id = '${
            walletRow.id
          }') AND status = 2 AND (created_at >= ${startDate.getTime()} AND created_at <= ${endDate.getTime()}) ORDER BY created_at ASC`,
        );

        // const [result] = await this.schoolableV2.query(
        //   `SELECT * FROM temp_little_wallets WHERE account_number = '${accountNumber}'`,
        // );

        walletRow.transactions = transactions;
        // const tempRecord: any = result[0];
        if (walletRow.transactions.length == 0)
          return {
            message: 'No transaction recorded.',
            link: '',
          };

        walletRow.totalDebits = 0;
        walletRow.transactions.forEach((row: any) => {
          if (row.outflow_wallets_id == walletRow.id) {
            const amount = Math.abs(row.amount) / 100;
            walletRow.totalDebits += amount;
          }
        });
        walletRow.totalCredits = 0;
        transactions.forEach((row: any) => {
          if (row.inflow_wallets_id == walletRow.id) {
            const amount = Math.abs(row.amount) / 100;
            walletRow.totalCredits += amount;
          }
        });

        // if (tempRecord && tempRecord.transactions.length > 0) {
        //   await Promise.all(
        //     tempRecord.transactions.map(async (row: any) => {
        //       const memo = 'Manual Debit ';
        //       if (row.reference) {
        //         try {
        //           const [transaction] = await this.schoolableV2.query(
        //             `SELECT * FROM wallet_transactions WHERE transaction_id = '${row.reference}'`,
        //           );
        //           if (transaction) {
        //             const record: any = transaction[0] ?? null;

        //             if (record !== null) {
        //               record.amount = Number(record.amount) * 100; // fix to align with others.
        //               // const
        //               walletRow.transactions.push(record);
        //               if (record.outflow_wallets_id == walletRow.id) {
        //                 walletRow.totalDebits += Math.abs(record.amount) / 100;
        //               } else if (record.inflow_wallets_id == walletRow.id) {
        //                 walletRow.totalCredits += Math.abs(record.amount) / 100;
        //               }
        //             }
        //           }
        //         } catch (e) {
        //           console.log(e, row);
        //         }
        //       } else {
        //         walletRow.transactions.push({
        //           id: row.id,
        //           amount: row.amount,
        //           inflow_wallets_id: null,
        //           memo,
        //         });

        //         walletRow.totalDebits += Number(row.amount);

        //         if (row.chargeAmount) {
        //           walletRow.transactions.push({
        //             amount: row.chargeAmount,
        //             inflow_wallets_id: null,
        //             memo: `Manual Debit Charge`,
        //             id: row.id,
        //           });
        //           walletRow.totalDebits += Number(row.chargeAmount);
        //         }
        //       }
        //     }),
        //   );
        // }

        record.wallet = walletRow;

        const statementFileName =
          accountNumber + '_' + Date.now() + '_wallet_statement.pdf';

        // const uniqueRecords: any = {};
        // record.wallet.transactions.forEach((row: any) => {
        //   uniqueRecords[row.id] = row;
        // });

        // record.wallet.transactions = Object.values(uniqueRecords);

        const data = {
          title: `Wallet Statement`,
          accountNumber,
          statementDate: new Date().toDateString(),
          name: record.wallet.tag,
          balance: record.wallet.balance,
          totalDebits: new Intl.NumberFormat().format(
            record.wallet.totalDebits,
          ),
          totalCredits: new Intl.NumberFormat().format(
            record.wallet.totalCredits,
          ),
          items: record.wallet.transactions.map((row: any) => {
            const dateCreated = new Date();
            const type =
              row.inflow_wallets_id == record.wallet.id ? 'CREDIT' : 'DEBIT';
            if (row.created_at) dateCreated.setTime(row.created_at);
            let amount = Math.abs(row.amount);
            if (row.created_at) amount = amount / 100;
            if (
              row.memo == '' &&
              (row.external_inflow_metadata || row.external_outflow_metadata)
            ) {
              if (type == 'DEBIT') {
                const memo =
                  row.external_outflow_metadata.desc ??
                  row.external_inflow_metadata.desc;

                const memoArray = memo.split('\n');
                row.memo = memoArray[0];
              } else {
                const memo =
                  row.external_inflow_metadata.desc ??
                  row.external_outflow_metadata.desc;
                const memoArray = memo.split('\n');
                row.memo = memoArray[0];
              }
            }
            if (type == 'CREDIT') {
              if (row.memo == null) {
                row.memo =
                  'External inflow to wallet / REF: ' + row.external_ref;
              }
            }
            return {
              id: row.id,
              amount: new Intl.NumberFormat().format(amount) ?? 0,
              type,
              memo: row.memo ?? '',
              date: row.created_at ? dateCreated?.toDateString() : '',
              timestamp: row.created_at ? dateCreated?.getTime() : Date.now(),
              clientRef: row.clientRef ?? null,
            };
          }),
        };

        // const itemsTimestamp = data.items.map(
        //   (record: any) => record.timestamp,
        // );
        // itemsTimestamp.sort((a: number, b: number) => a - b);
        // const newItems: any = {};
        // itemsTimestamp.forEach((timestamp: any) => {
        //   // const findItem = data.items.find((row: any) => {
        //   //   if (row.timestamp == timestamp) {
        //   //     if (row.clientRef !== null) {
        //   //       const foundLike = data.items.find(
        //   //         (record: any) => record.id == row.clientRef,
        //   //       );
        //   //       if (!foundLike) return true;
        //   //     } else {
        //   //       return true;
        //   //     }
        //   //   }
        //   // });
        //   const findItem = data.items.find(
        //     (row: any) => row.timestamp == timestamp,
        //   );
        //   if (findItem) newItems[timestamp.toString()] = findItem;
        // });
        // data.items = Object.values(newItems);

        const doc = new PDFDocument({ size: 'A4' });
        doc.pipe(fs.createWriteStream(statementFileName));
        const generator = new StatementPdfGenerator();
        generator.generateHeader(doc, {
          title: 'ACCOUNT STATEMENT',
        });
        endDate.setDate(endDate.getDate() - 1);
        generator.generateStatementInformation(doc, {
          name: data.name,
          accountNumber: data.accountNumber,
          totalCredits: data.totalCredits,
          totalDebits: data.totalDebits,
          statementDate: `${startDate.toDateString()} - ${endDate.toDateString()}`,
          currentBalance,
        });
        generator.generateStatementTable(doc, {
          items: data.items,
        });
        doc.end();
        // return data.items;
        const clientInstance = this.supabaseUploadService.getClientInstance();

        this.logger.debug(
          `Checking if bucket called "${this.bucketName}" exists.`,
        );

        const getBucket = await clientInstance.storage.getBucket(
          this.bucketName,
        );

        if (getBucket.data == null) {
          this.logger.debug(`Creating a bucket called "${this.bucketName}"`);
          await clientInstance.storage.createBucket(this.bucketName, {
            public: true,
          });
        }

        // const fileContent = await fs.readFile(statementFileName);

        this.logger.debug(
          `Started upload process to bucket called "${this.bucketName}"`,
        );
        // const upload: any = await clientInstance.storage
        //   .from(this.bucketName)
        //   .upload(`/${statementFileName}`, fileContent, {
        //     contentType: 'application/pdf',
        //     upsert: true,
        //   });
        const upload: any = await this.supabaseUploadService.uploadFile({
          bucketName: this.bucketName,
          contentType: 'application/pdf',
          fileExtension: 'pdf',
          filePath: statementFileName,
          storagePath: this.bucketStoragePath,
          option: { download: true },
        });

        if (upload.url !== null) {
          this.logger.debug('Completed upload process to bucket');

          await fs.unlink(statementFileName);
          return {
            link: upload.url ?? '',
            totalDebits: record.wallet.totalDebits,
            totalCredits: record.wallet.totalCredits,
          };
        } else {
          this.logger.debug('Upload process failed.');
          this.logger.error(upload.error);
          await fs.unlink(statementFileName);
          return {
            link: '',
            error: upload.error,
            message: 'Upload process failed',
            totalDebits: record.wallet.totalDebits,
            totalCredits: record.wallet.totalCredits,
          };
        }
      } else {
        return {
          message: 'No record found.',
          link: '',
        };
      }
    } else {
      throw new AppInputException(
        'Invalid start and end date. Please format date properly and try again. Eg. MM/DD/YYYY',
      );
    }
  }

  async generateV3Statement(
    accountNumber: string,
    query: QueryStatementWithRangeDto,
    options: StatementGenerateOptions,
  ) {
    const startDate = new Date(query.startDate.trim());
    const endDate = new Date(query.endDate.trim());
    endDate.setDate(endDate.getDate() + 1);

    const record: any = {};

    if (startDate && endDate) {
      if (isNaN(startDate.getTime()))
        throw new AppException('Invalid Start date');
      if (isNaN(endDate.getTime())) throw new AppException('Invalid End date');
      if (endDate < startDate)
        throw new AppInputException(
          'Start date must be greater than end date.',
        );
      this.logger.log('Trying to fetch wallet by account number.');

      const wallet = await this.walletRepo.findOne({
        where: {
          accountNumber,
        },
      });

      if (wallet) {
        let currentBalance: any = 0;
        const walletInfo = await this.getAccountBalance(wallet.id);
        currentBalance = new Intl.NumberFormat().format(
          Number(walletInfo.balance),
        );

        const walletRow: any = wallet;
        walletRow.transactions = [];

        const providerLink = await this.providerLinkRepo.findOne({
          where: {
            accountNumber,
          },
        });

        const transactionOrArray = [
          {
            fromAccountNumber: accountNumber,
          },
          {
            toAccountNumber: accountNumber,
          },
        ];

        if (providerLink) {
          transactionOrArray.push({
            toAccountNumber: providerLink.providerAccountNumber,
          });
        }

        const v3Transactions = await this.walletTransactionRepo.findAll({
          where: {
            [Op.or]: transactionOrArray,
            [Op.and]: {
              status: WalletTransactionStatus.SUCCESSFUL,
              createdAt: {
                [Op.gte]: startDate.getTime(),
                [Op.lte]: endDate.getTime(),
              },
            },
          },
          order: [['createdAt', 'ASC']],
        });

        if (v3Transactions.length > 0) {
          const transactionsFound: any = [];
          v3Transactions.forEach((row: any) => {
            transactionsFound.push({
              outflow_wallets_id:
                row.fromAccountNumber == accountNumber ? walletRow.id : null,
              inflow_wallets_id:
                row.toAccountNumber == accountNumber ? walletRow.id : null,
              created_at: row['createdAt'] ?? row['created_at'],
              amount: row.amount,
              memo: row.memo,
              txRef: row.shortTxRef ?? '',
            });
          });
          if (transactionsFound.length > 0) {
            transactionsFound.forEach((row: any) => {
              walletRow.transactions.push(row);
            });
          }
        }

        if (walletRow.transactions.length == 0)
          return {
            message: 'No transaction recorded.',
            link: '',
          };

        walletRow.totalDebits = 0;
        walletRow.transactions.forEach((row: any) => {
          if (row.outflow_wallets_id == walletRow.id)
            walletRow.totalDebits += Math.abs(row.amount);
        });
        walletRow.totalCredits = 0;
        walletRow.transactions.forEach((row: any) => {
          if (row.inflow_wallets_id == walletRow.id)
            walletRow.totalCredits += Math.abs(row.amount);
        });

        record.wallet = walletRow;

        const statementFileName =
          accountNumber + '_' + Date.now() + '_wallet_statement.pdf';

        const data = {
          title: `Wallet Statement`,
          accountNumber,
          statementDate: new Date().toDateString(),
          name: record.wallet.tag ?? wallet.accountName,
          balance: record.wallet.balance,
          totalDebits: new Intl.NumberFormat().format(
            record.wallet.totalDebits,
          ),
          totalCredits: new Intl.NumberFormat().format(
            record.wallet.totalCredits,
          ),
          items: record.wallet.transactions.map((row: any) => {
            const dateCreated = new Date();
            if (row.created_at) dateCreated.setTime(row.created_at);
            const memo =
              (row.memo ?? '') + (row.txRef ? ` / ${row.txRef}` : '');
            return {
              amount: new Intl.NumberFormat().format(Math.abs(row.amount)),
              type:
                row.inflow_wallets_id == record.wallet.id ? 'CREDIT' : 'DEBIT',
              memo,
              date: row.created_at ? dateCreated?.toDateString() : '',
              timestamp: row.created_at ? dateCreated.getTime() : Date.now(),
              txRef: row.txRef ?? '',
            };
          }),
        };
        // const itemsTimestamp = data.items.map(
        //   (record: any) => record.timestamp,
        // );
        // itemsTimestamp.sort((a: number, b: number) => a - b);
        // const newItems: any[] = [];
        // itemsTimestamp.forEach((timestamp: number) => {
        //   for (let index = 0; index < data.items.length; index++) {
        //     if (
        //       data.items[index].timestamp.toString() == timestamp.toString()
        //     ) {
        //       const current = data.items[index];
        //       // const findOne = newItems.filter((row) => {
        //       //   if (row.id == current.id) return true;
        //       // });
        //       // if (findOne.length == 0) newItems.push(current);
        //       newItems.push(current);
        //       break;
        //     }
        //   }
        // });
        // data.items = newItems;
        const doc = new PDFDocument({ size: 'A4' });
        doc.pipe(fs.createWriteStream(statementFileName));
        const generator = new StatementPdfGenerator();
        generator.generateHeader(doc, {
          title: options.title ?? 'ACCOUNT STATEMENT',
          imagePath: options.imagePath ?? generator.defaultImage,
        });
        endDate.setDate(endDate.getDate() - 1);
        generator.generateStatementInformation(doc, {
          name: data.name,
          accountNumber: data.accountNumber,
          totalCredits: data.totalCredits,
          totalDebits: data.totalDebits,
          statementDate: `${startDate.toDateString()} - ${endDate.toDateString()}`,
          currentBalance,
        });
        generator.generateStatementTable(doc, {
          items: data.items,
        });
        doc.end();

        const clientInstance = this.supabaseUploadService.getClientInstance();

        this.logger.debug(
          `Checking if bucket called "${this.bucketName}" exists.`,
        );

        const getBucket = await clientInstance.storage.getBucket(
          this.bucketName,
        );

        if (getBucket.data == null) {
          this.logger.debug(`Creating a bucket called "${this.bucketName}"`);
          await clientInstance.storage.createBucket(this.bucketName, {
            public: true,
          });
        }

        // const fileContent = await fs.readFile(statementFileName);

        this.logger.debug(
          `Started upload process to bucket called "${this.bucketName}"`,
        );
        // const upload: any = await clientInstance.storage
        //   .from(this.bucketName)
        //   .upload(`/${statementFileName}`, fileContent, {
        //     contentType: 'application/pdf',
        //     upsert: true,
        //   });
        const upload: any = await this.supabaseUploadService.uploadFile({
          bucketName: this.bucketName,
          contentType: 'application/pdf',
          fileExtension: 'pdf',
          filePath: statementFileName,
          storagePath: this.bucketStoragePath,
          option: { download: true },
        });

        if (upload.url !== null) {
          this.logger.debug('Completed upload process to bucket');

          await fs.unlink(statementFileName);
          return {
            link: upload.url ?? '',
            totalDebits: record.wallet.totalDebits,
            totalCredits: record.wallet.totalCredits,
          };
        } else {
          this.logger.debug('Upload process failed.');
          this.logger.error(upload.error);
          await fs.unlink(statementFileName);
          return {
            link: '',
            error: upload.error,
            message: 'Upload process failed',
            totalDebits: record.wallet.totalDebits,
            totalCredits: record.wallet.totalCredits,
          };
        }
      } else {
        return {
          message: 'No record found.',
          link: '',
        };
      }
    } else {
      throw new AppInputException(
        'Invalid start and end date. Please format date properly and try again. Eg. MM/DD/YYYY',
      );
    }
  }

  async generateLittleMonthlyPaymentAndSendToParents() {
    try {
      const date = new Date();
      date.setMonth(date.getMonth() - 1);
      const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
      const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);

      
      const littleParents: any = {};
      const currentMonthString = lastDay.getTime().toString();
      const littleChildrenStatements: any = {};
      const v3Transactions = await this.walletTransactionRepo.findAll({
        where: {
          [Op.and]: {
            status: WalletTransactionStatus.SUCCESSFUL,
            createdAt: {
              [Op.gte]: firstDay.getTime(),
              [Op.lte]: lastDay.getTime(),
            },
          },
        },
        order: [['createdAt', 'ASC']],
      });

      const months = [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
      ];
      const currentDate = new Date();
      const currentMonth = months[currentDate.getMonth() - 1] + ' ' + currentDate.getFullYear();

      const sendStatementToParents = async (params: {familyId: string; name: string; link: string}) => {
        const parents = littleParents[params.familyId];
        const message = [
          'Dear Parent,',
          '',
          `Please find below the account statement on your child's account for ${currentMonth}`,
          '',
          `Find account statement below;`,
          '',
        ];

        message.push(`${params.name} / ${params.link}`);
        message.push('');
        message.push('Regards');
        message.push('Little Customer Support Team 💛💚');

        for (const parent of parents) {
          const option = { emailSent: false, whatsAppSent: false };
          const [checkStatement] = await this.walletRepo.sequelizeInstance.query(
            `SELECT * FROM little_app_monthly_statements WHERE family_id = '${params.familyId}' AND statement_month = '${currentMonthString}' AND parent_id = '${parent.id}'`,
          );
          if (checkStatement.length == 0) {
            if (parent.phone_number) {
              this.chatService
                .sendWhatsAppMessage(
                  parent.phone_number,
                  this.chatService.formatMessage(message),
                )
                .then(() => {
                  console.log('Whatsapp message sent to parent.');
                });
              option.whatsAppSent = true;
            }

            if (parent.email_address) {
              this.emailService
                .sendTemplatedMail({
                  to: [parent.email_address],
                  subject: `Little Monthly Account Statement (${params.name})`,
                  templateName: 'little_statement',
                  templateParams: {
                    currentMonth,
                    statements: [
                      `${params.name} / <a href="${params.link}">${params.link}</a>`
                    ],
                  },
                })
                .then(() => {
                  console.log('Message sent to parent.');
                });
              option.emailSent = true;
            }

            this.littleStatementModel
              .create({
                familyId: params.familyId,
                parentId: parent.id,
                statementMonth: currentMonthString,
                children: { statement: [params.name, params.link] },
                emailSent: option.emailSent,
                whatsAppSent: option.whatsAppSent,
              })
              .then(() => {
                console.log('Statement logged successfully.');
              })
              .catch(() => {
                console.log('Failed to log statement.');
              });
          }
        }
      }

      for (const v3Transaction of v3Transactions) {
        let condition = '';
        if (v3Transaction.fromAccountNumber != null && v3Transaction.toAccountNumber != null) {
          condition = `(account_number = '${v3Transaction.fromAccountNumber}' OR account_number = '${v3Transaction.toAccountNumber}')`;
        } else {
          if (v3Transaction.fromAccountNumber == null && v3Transaction.toAccountNumber != null) {
            condition = `account_number = '${v3Transaction.toAccountNumber}'`;
          } else if (v3Transaction.toAccountNumber == null && v3Transaction.fromAccountNumber != null) {
            condition = `account_number = '${v3Transaction.fromAccountNumber}'`;
          }
        }
        const [getWallet] = await this.walletRepo.sequelizeInstance.query(`SELECT account_number, account_name, id FROM wallets WHERE ${condition}`);
        if (getWallet.length > 0) {
          for (const _wallet of getWallet) {
            const wallet: any = _wallet;
            const [littleWallet] = await this.walletRepo.sequelizeInstance.query(`SELECT id, little_user_id FROM little_app_wallets WHERE wallet_id = '${wallet.id}'`);
            if (littleWallet.length > 0) {
              const getLittleWallet: any = littleWallet[0];
              const [littleChild] = await this.walletRepo.sequelizeInstance.query(
                `SELECT id,user_id,family_id FROM little_app_users WHERE user_role = 'child' AND status = 'active' AND id = '${getLittleWallet.little_user_id}'`,
              );
              if (littleChild.length > 0) {
                const littleUser: any = littleChild[0];
                // const [checkStatement] = await this.replicaV3.query(
                //   `SELECT * FROM little_app_monthly_statements WHERE family_id = '${littleUser.family_id}' AND statement_month = '${currentMonthString}'`,
                // );
                // if (checkStatement.length == 0) {
                  if (!littleParents[littleUser.family_id]) {
                    const [adultArr] = await this.walletRepo.sequelizeInstance.query(
                      `SELECT id FROM family_user_types WHERE type_name = 'Adult'`,
                    );
                    const adult: any = adultArr[0];
                    const [familyMembers] = await this.walletRepo.sequelizeInstance.query(
                      `SELECT * FROM family_members WHERE family_id = '${littleUser.family_id}' AND (family_user_type_id = '${adult.id}' OR legacy_family_role = 'GUARDIAN_FAMILY_ROLE')`,
                    );
                    const parents = [];
                    for (const familyMember of familyMembers) {
                      const parent: any = familyMember;
                      const [parentUser] = await this.walletRepo.sequelizeInstance.query(
                        `SELECT * FROM users WHERE id = '${parent.user_id}'`,
                      );
                      if (parentUser.length > 0) {
                        parents.push(parentUser[0]);
                      }
                    }
                    littleParents[littleUser.family_id] = parents;
                    littleChildrenStatements[littleUser.family_id] = [];
                  }
                  // proceed.
                  const statement = await this.generateV3Statement(
                    wallet.account_number,
                    {
                      startDate: firstDay.toDateString(),
                      endDate: lastDay.toDateString(),
                    },
                    {}
                  );
    
                  this.logger.debug(statement);

                  if (
                    statement.link != '' &&
                    littleUser.family_id in littleChildrenStatements
                  ) {
                    littleChildrenStatements[littleUser.family_id].push({
                      name: wallet.account_name,
                      link: statement.link,
                    });

                    sendStatementToParents({
                      familyId: littleUser.family_id,
                      name: wallet.account_name,
                      link: statement.link,
                    });
                  }
                }
              // }
            }
          }
        }
      }

      
    } catch (e) {
      console.log(e);
    }

    return false;
  }

  async updateTransactionCreatedAtV3() {
    const startDate = new Date('2024-05-07T00:00:00');
    const endDate = new Date('2024-05-07T23:59:00');

    const transactions = await this.walletTransactionRepo.findAll({
      where: {
        createdAt: {
          [Op.gte]: startDate.getTime(),
          [Op.lte]: endDate.getTime(),
        },
      },
    });

    // const trans = transactions.filter((transaction) => {
    //   const createdAt = new Date();
    //   createdAt.setTime(Number(transaction.createdAt));
    //   // console.log(createdAt);
    // });
    const withoutRef = [];

    let currentCount = 0;
    // eslint-disable-next-line prefer-const
    let maxRuns = 500;
    const runMigration = () => {
      this.logger.log('Starting migration..');
      const nextStop = currentCount + maxRuns;
      setTimeout(async () => {
        let index;
        for (index = currentCount; index < transactions.length; index++) {
          const transaction = transactions[index];
          if (transaction.clientRef != null) {
            // short_tx_ref, client_ref
            const [result] = await this.schoolableFinance.query(
              `SELECT created_at FROM wallet_transactions WHERE id = '${transaction.clientRef}'`,
            );
            const oldTransaction: any = result[0];
            if (oldTransaction) {
              this.logger.log(
                '(' + index + ') Updating Client Ref: ' + transaction.clientRef,
              );
              const oldTimeStamp = Number(oldTransaction.created_at);
              const createdAt = new Date();
              createdAt.setTime(oldTimeStamp);

              const update = await this.walletTransactionRepo.update(
                {
                  createdAt: oldTimeStamp,
                },
                {
                  where: {
                    id: transaction.id,
                  },
                },
              );
              if (update)
                this.logger.log('Updated to ' + createdAt.toDateString());
            }
          } else {
            withoutRef.push(transaction);
          }

          if (index == nextStop) break;
          currentCount++;
        }
        if (index == nextStop && currentCount < transactions.length) {
          setTimeout(() => {
            this.logger.log('Current Count: ' + currentCount);
            runMigration();
          }, 80000);
        }
      }, 1000);
    };

    runMigration();
    // const transactions = await this.walletTransactionRepo.findAll();

    // await Promise.all(
    //   transactions.map(async (transaction) => {
    //     const createdAt = transaction.createdAt;
    //     const dateCreated = new Date();
    //     dateCreated.setTime(Number(createdAt));
    //     if (dateCreated) {
    //     } else {
    //       console.log('Invalid Date', transaction.id);
    //     }
    //   }),
    // );
    // console.log(transactions.length);
  }

  async generateSchoolablePayStatement(
    accountNumber: string,
    query: QueryStatementWithRangeDto,
  ) {
    // validate account number
    const getWallet = await this.walletRepo.findOne({
      where: {
        accountNumber,
      },
    });

    if (!getWallet) throw new AppInputException('Wallet does not exists.');
    // check schools for org ID
    const school = await this.schoolRepo.findOne({
      where: {
        orgId: getWallet.organizationId,
      },
    });

    if (!school) throw new AppInputException('Organization not a school on schoolable pay.');
    
    return await this.generateV3Statement(accountNumber, query, {
      title: 'ACCOUNT STATEMENT',
      imagePath: 'schoolable-icon.png',
    })
  }

  private async getAccountBalance(walletId: string) {
    let balance = 0;
    let trueBalance = 0;
    const walletInformation: any = { accountName: '', accountNumber: '' };
    const [walletInfo] = await this.walletRepo.sequelizeInstance.query(
      `SELECT ledger_account_number, account_number, account_name FROM wallets WHERE id = '${walletId}'`,
    );

    if (walletInfo.length > 0) {
      const ledger: any = walletInfo[0];
      walletInformation.accountName = ledger.account_name;
      walletInformation.accountNumber = ledger.account_number;
      const [ledgerInfo] = await this.walletRepo.sequelizeInstance.query(
        `SELECT current_active_block_id FROM ledger_accounts WHERE account_number = '${ledger.ledger_account_number}'`,
      );
      if (ledgerInfo.length > 0) {
        const ledgerBlock: any = ledgerInfo[0];
        const [activeBlock] = await this.walletRepo.sequelizeInstance.query(
          `SELECT id FROM account_blocks WHERE id = '${ledgerBlock.current_active_block_id}'`,
        );
        if (activeBlock.length > 0) {
          const block: any = activeBlock[0];
          const [blockEntries] = await this.walletRepo.sequelizeInstance.query(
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
