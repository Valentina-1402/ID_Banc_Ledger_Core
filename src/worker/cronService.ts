/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-require-imports */
import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { APP_REPOSITORIES } from 'src/core/constants';
import { OrganizationMemberRepository } from 'src/core/database/repositories/organization-member.repo';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { PosTerminalProfileRepository } from 'src/core/database/repositories/pos-profile.repo';
import { PosTerminalRepository } from 'src/core/database/repositories/pos-terminal.repo';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { WalletProvider } from 'src/core/types/enums';
import {
  IPOS_SETTLEMENT_FREQUENCY,
  POS_SETTLEMENT_FREQUENCY,
  VIRTUAL_ACCOUNT_SETTLEMENT_FREQUENCY,
} from 'src/core/types/enums/pos.enums';
import { DateStamp } from 'src/core/utils/date';
import { PosTransactionService } from 'src/domain/pos-terminal/pos-transaction/pos-transaction.service';
import { SettlementService } from 'src/domain/pos-terminal/settlement/settlement.service';
import { MigrationService } from 'src/domain/wallet/readycash/migration.service';
import { WalletActivityReportService } from 'src/domain/wallet/wallet-activity-report/wallet-activity-report.service';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { LittleAppOrganizationRepository } from 'src/core/database/repositories/little/little-app-organization.repo';
import { LittleAppUserRepository } from 'src/core/database/repositories/little/little-app-user.repo';
import { GruppService } from 'src/domain/wallet/wallet-providers/grupp/grupp.service';
import { LedgerAccountRepository } from 'src/core/database/repositories/ledger-account.repo';
import { JournalRepository } from 'src/core/database/repositories/journal.repo';
import { ChartOfAccountRepository } from 'src/core/database/repositories/chart-of-account.repo';
import { BlockMetaRepository } from 'src/core/database/repositories/block-meta.repo';
import { AccountBlockRepository } from 'src/core/database/repositories/account-block.repo';
import { TransactionRepository } from 'src/core/database/repositories/transaction.repo';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { PayedPosService } from 'src/apps/payed-pos/payed-pos.service';
import { WalletProviderLinksRepository } from 'src/core/database/repositories/wallet-provider-links.repo';
import { VirtualWalletBalanceRepository } from 'src/core/database/repositories/virtual-wallet-balance.repo';
import { AccountService } from 'src/domain/ledger/account/account.service';
import WalletModel from 'src/core/database/models/wallet.model';
import { LittleAppWalletRepository } from 'src/core/database/repositories/little/little-app-wallet.repo';
import { APP_LABELS } from 'src/core/types/apps';
import LittleAppWalletModel from 'src/core/database/models/little-app-wallet.model';
import { RevstackCustomerWalletRepository } from 'src/core/database/repositories/revstack/customer/customer-wallet.repo';
import CustomerWalletModel from 'src/core/database/models/revstack-app-customer-wallet.model';
import WalletProviderLinkModel from 'src/core/database/models/wallet-provider-links.model';
import { WalletOverdraftService } from 'src/domain/wallet/wallet-overdraft/wallet-overdraft.service';
import { SterlingService } from 'src/domain/wallet/wallet-providers/sterling/sterling.service';
import { RevstackWalletService } from 'src/apps/revstack/wallet/wallet.service';
import { IposUtilService } from 'src/domain/pos-terminal/ipos/ipos-util.service';
import { StatementService } from 'src/domain/statement/statement.service';
import { SchoolablePayInvoiceService } from 'src/apps/schoolablepay/invoices/invoice.service';
import { PayedService } from 'src/domain/wallet/wallet-providers/payed/payed.service';
import { LittleWalletService } from 'src/apps/little/wallet/wallet.service';
import { AsyncPosService } from 'src/domain/pos-terminal/async-pos/async-pos.service';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const csvToJson = require('csv-file-to-json');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const normalize = require('normalize-object');
// import { BALANCE_DIFFERENCE } from 'uploads/csvjson2';

// Every 6hours
// const SIX_HOURLY = '0 */6 * * *';
// const END_OF_DAY = '0 0 * * *';

const SIX_HOURLY = '0 */6 * * *';
const THREE_HOURLY = '0 */3 * * *';
const END_OF_DAY = '0 0 * * *';
const TEST_CRON_TIME = '2 * * * * *';
const EVERY_HALF_MINUTES = '30 * * * * *';
const EVERY_MINUTES = '59 * * * * *';
const POS_STATUS_PROCESSING_EVERY_HALF_MINUTES = '30 * * * * *';
const EVERY_15_MINUTES = '*/15 * * * *';
const EVERY_10_MINUTES = '*/10 * * * *';
const EVERY_5_MINUTES = '*/5 * * * *';
const EVERY_4_MINUTES_POS_JOB_1 = '*/4 * * * *';
const EVERY_5_MINUTES_POS_JOB_2 = '*/5 * * * *';
const EVERY_6_MINUTES_POS_JOB_3 = '*/6 * * * *';



function getSupabaseV2FunctionBaseUrl(functionName: string): string {
  const supabaseUrl = <string>process.env.SUPABASE_URL;
  const strList = supabaseUrl.split('https://');

  if (strList.length > 1) {
    const projectId = strList[1]?.split('.')[0] ?? '';

    return `https://${projectId}.functions.supabase.co/${functionName}`;
  } else return functionName;
}

const SUPABASE_RETRY_ENDPOINT =
  getSupabaseV2FunctionBaseUrl('virtual-account') + '/payed/retry';

function computeSettlementPeriod(time: string): string {
  const now = new Date();
  const prevTime = new DateStamp(now.getTime());

  if (time === SIX_HOURLY) {
    prevTime.addHours(-6);
  } else {
    prevTime.addHours(-12);
  }

  return `${new Date(prevTime.value()[0])} - ${now}`;
}

// CAFEONE MIGRATIONS
async function migrateLedgerAccounts(params: {
  ledgerAccountRepo: LedgerAccountRepository;
}): Promise<void> {
  console.log('starting...');
  const startAt = 0;
  const json = await csvToJson({
    filePath: './uploads/data-1718786590280-ledger_accounts.csv',
    separator: ',',
  });

  let dataList: any[] = [];

  for (let i = startAt; i < json.length; i++) {
    const normData = normalize(json[i], 'camel');
    // console.log('Data', normData);
    dataList.push({
      ...normData,
      deletedAt: undefined,
    });

    if (i % 100 === 0 || i === json.length - 1) {
      const createdData = await params.ledgerAccountRepo.bulkCreate(dataList);

      console.log(
        'Created:',
        i,
        dataList[0].id === createdData[0].id,
        dataList[0].createdAt === createdData[0].createdAt,
        'Number of data Fetched:',
        dataList.length,
      );

      dataList = [];
    }

    // const createdData = await params.ledgerAccountRepo.create({
    //   ...normData,
    //   deletedAt: undefined,
    // });
  }
}

async function migrateJournalEntries(params: {
  journalRepo: JournalRepository;
}): Promise<void> {
  const startAt = 0;
  const json = await csvToJson({
    filePath: './uploads/data-1718786714985-journal_entries.csv',
    separator: ',',
  });

  let dataList: any[] = [];

  for (let i = startAt; i < json.length; i++) {
    const normData = normalize(json[i], 'camel');
    dataList.push({
      ...normData,
      deletedAt: undefined,
    });

    if (i % 100 === 0 || i === json.length - 1) {
      const createdData = await params.journalRepo.bulkCreate(dataList);

      console.log(
        'Created:',
        i,
        dataList[0].id === createdData[0].id,
        dataList[0].createdAt === createdData[0].createdAt,
        'Number of data Fetched:',
        dataList.length,
      );

      dataList = [];
    }
  }
}

async function migrateChartOfAccounts(params: {
  chargOfAccountRepo: ChartOfAccountRepository;
}): Promise<void> {
  const startAt = 50336;
  const json = await csvToJson({
    filePath: './uploads/data-1718786789152-chart_of_accounts.csv',
    separator: ',',
  });

  let dataList: any[] = [];

  for (let i = startAt; i < json.length; i++) {
    const normData = normalize(json[i], 'camel');
    dataList.push({
      ...normData,
      // accountNumber: normData.accountNumber + '333333',
      // name: normData.name + '333333',
      deletedAt: undefined,
    });

    try {
      if (i % 100 === 0 || i === json.length - 1) {
        // i % 100 === 0 || i === json.length - 1
        // dataList.length === 1
        console.log(dataList[0]);
        const createdData = await params.chargOfAccountRepo.bulkCreate(
          dataList,
        );

        console.log(
          'Created:',
          i,
          dataList[0].id === createdData[0].id,
          dataList[0].createdAt === createdData[0].createdAt,
          'Number of data Fetched:',
          dataList.length,
        );

        dataList = [];
      }

      // break;
    } catch (e) {
      console.log(e);
      throw e;
    }
  }
}

async function migrateBlockMeta(params: {
  blockMetaRepo: BlockMetaRepository;
}): Promise<void> {
  const startAt = 0;
  const json = await csvToJson({
    filePath: './uploads/data-1718786883999-block_meta.csv',
    separator: ',',
  });

  let dataList: any[] = [];

  for (let i = startAt; i < json.length; i++) {
    const normData = normalize(json[i], 'camel');
    dataList.push({
      ...normData,
      deletedAt: undefined,
    });

    if (i % 100 === 0 || i === json.length - 1) {
      const createdData = await params.blockMetaRepo.bulkCreate(dataList);

      console.log(
        'Created:',
        i,
        dataList[0].id === createdData[0].id,
        dataList[0].createdAt === createdData[0].createdAt,
        'Number of data Fetched:',
        dataList.length,
      );

      dataList = [];
    }
  }
}

async function migrateAccountBlocks(params: {
  accountBlockRepo: AccountBlockRepository;
}): Promise<void> {
  const startAt = 0;
  const json = await csvToJson({
    filePath: './uploads/data-1718786925858-account_blocks.csv',
    separator: ',',
  });

  let dataList: any[] = [];

  for (let i = startAt; i < json.length; i++) {
    const normData = normalize(json[i], 'camel');
    dataList.push({
      ...normData,
      deletedAt: undefined,
    });

    if (i % 100 === 0 || i === json.length - 1) {
      const createdData = await params.accountBlockRepo.bulkCreate(dataList);

      console.log(
        'Created:',
        i,
        dataList[0].id === createdData[0].id,
        dataList[0].createdAt === createdData[0].createdAt,
        'Number of data Fetched:',
        dataList.length,
      );

      dataList = [];
    }
  }
}

async function migrateLedgerTransactions(params: {
  ledgerTxRepo: TransactionRepository;
}): Promise<void> {
  const startAt = 0;
  const json = await csvToJson({
    filePath: './uploads/data-1718787020949-transactions.csv',
    separator: ',',
  });

  let dataList: any[] = [];

  for (let i = startAt; i < json.length; i++) {
    const normData = normalize(json[i], 'camel');
    dataList.push({
      ...normData,
      deletedAt: undefined,
    });

    if (i % 100 === 0 || i === json.length - 1) {
      const createdData = await params.ledgerTxRepo.bulkCreate(dataList);

      console.log(
        'Created:',
        i,
        dataList[0].id === createdData[0].id,
        dataList[0].createdAt === createdData[0].createdAt,
        'Number of data Fetched:',
        dataList.length,
      );

      dataList = [];
    }
  }
}

async function migrateCafeoneUsers(params: {
  userRepo: UserRepository;
}): Promise<void> {
  const startAt = 0;
  const json = await csvToJson({
    filePath: './uploads/data-1718787090262-users.csv',
    separator: ',',
  });

  for (let i = startAt; i < json.length; i++) {
    const normData = normalize(json[i], 'camel');
    // console.log(normData);
    // break;

    try {
      const createdData = await params.userRepo.create({
        id: normData.id,
        emailAddress: normData.email,
        password: normData.password,
        type: 'user',
        createdAt: normData.createdAt,
        updatedAt: normData.updatedAt,
        deletedAt: undefined,
      });

      console.log(
        'Created:',
        i,
        normData.id === createdData.id,
        normData.createdAt === createdData.createdAt,
      );
    } catch (e) {
      console.log(e);
      throw e;
    }
  }
}

async function migrateCafeoneOrganizations(params: {
  orgRepo: OrganizationRepository;
}): Promise<void> {
  const startAt = 0;
  const json = await csvToJson({
    filePath: './uploads/data-1718787140423-organizations.csv',
    separator: ',',
  });

  for (let i = startAt; i < json.length; i++) {
    const normData = normalize(json[i], 'camel');
    // console.log(normData);
    // break;

    try {
      const createdData = await params.orgRepo.create({
        id: normData.id,
        ownerId: normData.ownerId,
        name: normData.name,
        createdAt: normData.createdAt,
        updatedAt: normData.updatedAt,
        deletedAt: undefined,
      });

      console.log(
        'Created:',
        i,
        normData.id === createdData.id,
        normData.createdAt === createdData.createdAt,
      );
    } catch (e) {
      console.log(e);
      // throw e;
    }
  }
}

async function migrateCafeoneWallets(params: {
  walletRepo: WalletRepository;
}): Promise<void> {
  const startAt = 0;
  const json = await csvToJson({
    filePath: './uploads/data-1718787212274-wallets.csv',
    separator: ',',
  });

  for (let i = startAt; i < json.length; i++) {
    const normData = normalize(json[i], 'camel');
    // console.log(normData);
    // break;

    try {
      const createdData = await params.walletRepo.create({
        ...normData,
        deletedAt: undefined,
      });

      console.log(
        'Created:',
        i,
        normData.id === createdData.id,
        normData.createdAt === createdData.createdAt,
      );
    } catch (e) {
      console.log(e);
      throw e;
    }
  }
}

async function migrateCafeoneProviderWallets(params: {
  providerLinkRepo: WalletProviderLinksRepository;
}): Promise<void> {
  const startAt = 0;
  const json = await csvToJson({
    filePath: './uploads/wallet_provider_links_202406241501.csv',
    separator: ',',
  });

  let dataList: any[] = [];

  for (let i = startAt; i < json.length; i++) {
    const normData = normalize(json[i], 'camel');
    dataList.push({
      ...normData,
      provider: 'cone',
      deletedAt: undefined,
    });

    if (i % 100 === 0 || i === json.length - 1) {
      try {
        const createdData = await params.providerLinkRepo.bulkCreate(dataList);

        console.log(
          'Created:',
          i,
          dataList[0].id === createdData[0].id,
          dataList[0].createdAt === createdData[0].createdAt,
          'Number of data Fetched:',
          dataList.length,
        );
        dataList = [];
      } catch (e) {
        console.log(e);
        throw e;
      }
    }
  }
}

// COPY WALLET TO VIRTUAL ACCOUNT TABLES
async function copyWalletsToVirtualWalletTable(params: {
  walletRepo: WalletRepository;
  virtualWalletRepo: VirtualWalletBalanceRepository;
  accountService: AccountService;
  pageNumber: number;
}): Promise<void> {
  const pageSize = 200;
  const wallets = await params.walletRepo.findAll({
    where: {},
    limit: pageSize,
    offset: (params.pageNumber - 1) * pageSize,
  });

  console.log('WALLETS FETCHED:', wallets.length);

  async function processVWallet(wallet: WalletModel) {
    try {
      const balance = await params.accountService.accountBalance({
        accountNumber: wallet.ledgerAccountNumber,
      });

      await params.virtualWalletRepo.update(
        {
          balance,
        },
        {
          where: {
            walletId: wallet.id,
          },
        },
      );

      // await params.virtualWalletRepo.create({
      //   accountNumber: wallet.accountNumber,
      //   ledgerAccountNumber: wallet.ledgerAccountNumber,
      //   walletId: wallet.id,
      //   ownerId: wallet.ownerId,
      //   organizationId: wallet.organizationId,
      //   balance: 0,
      // });
    } catch (e) {
      console.log(e);
      // console.log(wallet.accountNumber, 'already created...');
    }
  }

  const promises: Promise<void>[] = [];

  for (const wallet of wallets) {
    promises.push(processVWallet(wallet));
  }

  await Promise.allSettled(promises);

  console.log('OFFSET:', params.pageNumber, (params.pageNumber - 1) * pageSize);
}

async function updateAppIdToVirtualWalletTable(params: {
  virtualWalletRepo: VirtualWalletBalanceRepository;
  littleWalletRepo: LittleAppWalletRepository;
  pageNumber: number;
}): Promise<void> {
  const pageSize = 200;
  const wallets = await params.littleWalletRepo.findAll({
    where: {},
    limit: pageSize,
    offset: (params.pageNumber - 1) * pageSize,
  });

  console.log('WALLETS FETCHED:', wallets.length);

  async function processVWallet(wallet: LittleAppWalletModel) {
    try {
      await params.virtualWalletRepo.update(
        {
          appId: APP_LABELS.LITTLE_APP,
        },
        {
          where: {
            walletId: wallet.walletId,
          },
        },
      );
    } catch (e) {
      console.log(e);
    }
  }

  const promises: Promise<void>[] = [];

  for (const wallet of wallets) {
    promises.push(processVWallet(wallet));
  }

  await Promise.allSettled(promises);

  console.log('OFFSET:', params.pageNumber, (params.pageNumber - 1) * pageSize);
}

async function updateCONEAppIdToVirtualWalletTable(params: {
  virtualWalletRepo: VirtualWalletBalanceRepository;
  walletLinkRepo: WalletProviderLinksRepository;
  pageNumber: number;
}): Promise<void> {
  const pageSize = 200;
  const wallets = await params.walletLinkRepo.findAll({
    where: {
      provider: WalletProvider.CONE,
    },
    limit: pageSize,
    offset: (params.pageNumber - 1) * pageSize,
  });

  console.log('WALLETS FETCHED:', wallets.length);

  async function processVWallet(wallet: WalletProviderLinkModel) {
    try {
      await params.virtualWalletRepo.update(
        {
          appId: APP_LABELS.WAAS_APP,
        },
        {
          where: {
            accountNumber: wallet.accountNumber,
          },
        },
      );
    } catch (e) {
      console.log(e);
    }
  }

  const promises: Promise<void>[] = [];

  for (const wallet of wallets) {
    promises.push(processVWallet(wallet));
  }

  await Promise.allSettled(promises);

  console.log('OFFSET:', params.pageNumber, (params.pageNumber - 1) * pageSize);
}

async function updateAppIdToVirtualWalletTable2(params: {
  virtualWalletRepo: VirtualWalletBalanceRepository;
  customerWalletRepo: RevstackCustomerWalletRepository;
  pageNumber: number;
}): Promise<void> {
  const pageSize = 200;
  const wallets = await params.customerWalletRepo.findAll({
    where: {},
    limit: pageSize,
    offset: (params.pageNumber - 1) * pageSize,
  });

  console.log('WALLETS FETCHED:', wallets.length);

  async function processVWallet(wallet: CustomerWalletModel) {
    try {
      await params.virtualWalletRepo.update(
        {
          appId: APP_LABELS.REVSTACK_APP,
        },
        {
          where: {
            walletId: wallet.walletId,
          },
        },
      );
    } catch (e) {
      console.log(e);
    }
  }

  const promises: Promise<void>[] = [];

  for (const wallet of wallets) {
    promises.push(processVWallet(wallet));
  }

  await Promise.allSettled(promises);

  console.log('OFFSET:', params.pageNumber, (params.pageNumber - 1) * pageSize);
}

@Injectable()
export class CronService {
  private readonly logger = new Logger(CronService.name);
  private pageNumber = 1;
  private migrationInProgress = false;
  private statementInProgress = false;

  private posJob1Inprogress = false;
  private posJob2InProgress = false;
  private posJob3InProgress = false;

  private dbConnected = false;

  constructor(
    private readonly readycashService: MigrationService,
    @Inject(APP_REPOSITORIES.ORGANIZATION_MEMBERS)
    private readonly orgMemberRepo: OrganizationMemberRepository,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly organizationRepo: OrganizationRepository,
    private readonly walletService: WalletService,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(APP_REPOSITORIES.POS_PROFILE)
    private readonly posProfileRepo: PosTerminalProfileRepository,
    @Inject(APP_REPOSITORIES.POS_TERMINAL)
    private readonly posTerminalRepo: PosTerminalRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_ORGANIZATION)
    private readonly littleOrgRepo: LittleAppOrganizationRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_USER)
    private readonly littleAppUserRepo: LittleAppUserRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_WALLET)
    private readonly littleAppWalletRepo: LittleAppWalletRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_CUSTOMER_WALLET)
    private readonly revstackAppCustomerWalletRepo: RevstackCustomerWalletRepository,
    @Inject(APP_REPOSITORIES.LEDGER_ACCOUNT)
    private readonly ledgerAccountRepo: LedgerAccountRepository,
    @Inject(APP_REPOSITORIES.JOURNAL)
    private readonly journalRepo: JournalRepository,
    @Inject(APP_REPOSITORIES.CHART_OF_ACCOUNT)
    private readonly chartOfAccountRepo: ChartOfAccountRepository,
    @Inject(APP_REPOSITORIES.BLOCK_META)
    private readonly blockMetaRepo: BlockMetaRepository,
    @Inject(APP_REPOSITORIES.ACCOUNT_BLOCK)
    private readonly accountBlockRepo: AccountBlockRepository,
    @Inject(APP_REPOSITORIES.TRANSACTION)
    private readonly ledgerTxRepo: TransactionRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepo: UserRepository,
    @Inject(APP_REPOSITORIES.WALLET_PROVIDER_LINKS)
    private readonly providerLink: WalletProviderLinksRepository,
    private readonly ledgerAccountService: AccountService,
    @Inject(APP_REPOSITORIES.VIRTUAL_WALLET_BALANCE)
    private readonly virtualWalletBalanceRepo: VirtualWalletBalanceRepository,
    private readonly payedPosService: PayedPosService,
    private readonly sterlingService: SterlingService,
    private readonly gruppService: GruppService,
    private readonly payedService: PayedService,
    private walletActivityReportService: WalletActivityReportService,
    private readonly posSettlementService: SettlementService,
    private readonly posTransactionService: PosTransactionService,
    private readonly overdraftService: WalletOverdraftService,
    private readonly iposUtilService: IposUtilService,
    private readonly revstackWalletService: RevstackWalletService,
    private readonly statementService: StatementService,
    private readonly schoolInvoiceService: SchoolablePayInvoiceService,
    private readonly littleWalletService: LittleWalletService,
    private readonly asyncPosService: AsyncPosService,
  ) {}

  @Cron(SIX_HOURLY)
  sixHourlyPosTerminalSettlement() {
    this.logger.debug(`Settling SIX_HOURLY pos transactions...`);

    console.log(computeSettlementPeriod(SIX_HOURLY));

    this.posSettlementService
      .settlePosTransactions({
        settlementFrequency: POS_SETTLEMENT_FREQUENCY.SIX_HOURLY,
        settlementPeriod: computeSettlementPeriod(SIX_HOURLY),
      })
      .then(() => {
        this.logger.debug('done settling transactions');
      });
  }

  @Cron(END_OF_DAY)
  dailyPosTerminalSettlement() {
    this.logger.debug(`Settling END_OF_DAY pos transactions...`);
    // this.posSettlementService
    //   .settlePosTransactions({
    //     settlementFrequency: POS_SETTLEMENT_FREQUENCY.END_OF_DAY,
    //     settlementPeriod: computeSettlementPeriod(
    //       POS_SETTLEMENT_FREQUENCY.END_OF_DAY,
    //     ),
    //   })
    //   .then(() => {
    //     this.logger.debug('done settling transactions');
    //   });
  }

  @Cron(END_OF_DAY)
  exportDailyPosTransactions() {
    this.logger.debug('Exporting daily POS transactions...');
    // this.posTransactionService
    //   .exportAndSendDailyTransactions({
    //     emailAddress: 'some@email.com',
    //   })
    //   .then(() => {
    //     this.logger.debug('done exporting transactions');
    //   });
  }

  @Cron(POS_STATUS_PROCESSING_EVERY_HALF_MINUTES)
  processPosSettlementStatuses() {
    this.logger.debug('Processing Pending Settlement Status...');
    this.posSettlementService.settlementJobHandler().then(() => {
      this.logger.debug('done Processing pending settlement status');
    });
  }

  @Cron(END_OF_DAY)
  processOverdraftWallets() {
    this.logger.debug('Processing overdraft wallets...');
    this.overdraftService.handleOverdraftSessions().then(() => {
      this.logger.debug('done Processing overdraft wallets');
    });
  }

  @Cron(TEST_CRON_TIME)
  async migrateSchoolableWallets() {
    this.logger.debug('Migrating schoolable wallets...');

    if (this.pageNumber > 1500 || this.migrationInProgress) {
      return;
    }

    this.migrationInProgress = true;

    if (!this.dbConnected) {
      await this.readycashService.connectDb();
      this.dbConnected = true;
    }

    // CAFEONE MIGRATION
    // await migrateLedgerAccounts({
    //   ledgerAccountRepo: this.ledgerAccountRepo,
    // });
    // await migrateJournalEntries({
    //   journalRepo: this.journalRepo,
    // });
    // await migrateChartOfAccounts({
    //   chargOfAccountRepo: this.chartOfAccountRepo,
    // });
    // await migrateBlockMeta({
    //   blockMetaRepo: this.blockMetaRepo,
    // });
    // await migrateAccountBlocks({
    //   accountBlockRepo: this.accountBlockRepo,
    // });
    // await migrateLedgerTransactions({
    //   ledgerTxRepo: this.ledgerTxRepo,
    // });
    // await migrateCafeoneUsers({
    //   userRepo: this.userRepo,
    // });
    // await migrateCafeoneOrganizations({
    //   orgRepo: this.organizationRepo,
    // });
    // await migrateCafeoneWallets({
    //   walletRepo: this.walletRepo,
    // });
    // await migrateCafeoneProviderWallets({
    //   providerLinkRepo: this.providerLink,
    // });

    // await copyWalletsToVirtualWalletTable({
    //   walletRepo: this.walletRepo,
    //   virtualWalletRepo: this.virtualWalletBalanceRepo,
    //   accountService: this.ledgerAccountService,
    //   pageNumber: this.pageNumber,
    // });

    // await updateAppIdToVirtualWalletTable({
    //   littleWalletRepo: this.littleAppWalletRepo,
    //   pageNumber: this.pageNumber,
    //   virtualWalletRepo: this.virtualWalletBalanceRepo,
    // });

    // await updateAppIdToVirtualWalletTable2({
    //   customerWalletRepo: this.revstackAppCustomerWalletRepo,
    //   pageNumber: this.pageNumber,
    //   virtualWalletRepo: this.virtualWalletBalanceRepo,
    // });

    // await updateCONEAppIdToVirtualWalletTable({
    //   pageNumber: this.pageNumber,
    //   virtualWalletRepo: this.virtualWalletBalanceRepo,
    //   walletLinkRepo: this.providerLink,
    // });

    this.pageNumber += 1;
    this.migrationInProgress = false;

    console.log('MIGRATING PAGE', this.pageNumber);
  }

  @Cron(EVERY_HALF_MINUTES)
  processWalletEvents() {
    this.logger.debug(`Processing events...`);

    this.walletActivityReportService
      .processEvents({
        pageLimit: 50,
        pageNumber: 1,
      })
      .then(() => {
        this.logger.debug('done processing wallet events');
      });
  }

  @Cron(EVERY_10_MINUTES)
  async processPendingSupabaseInflow() {
    this.logger.debug('PROCESSING SUPABASE PENDING OUTFLOWS....');
    // const transactions =
    //   await this.walletService.listPayedSupabasePendingOrFailedInflows({
    //     pagination: {
    //       order: 'OLDEST_FIRST',
    //       pagenNumber: 1,
    //       pageSize: 50,
    //     },
    //   });

    // for (const tx of transactions.data) {
    //   if (tx.metaData) {
    //     try {
    //       await axios.post(SUPABASE_RETRY_ENDPOINT, {
    //         event: 'inflow',
    //         data: tx.metaData,
    //         id: tx.id,
    //       });
    //     } catch (e) {
    //       console.log(e);
    //     }
    //   }
    // }
  }

  @Cron(EVERY_15_MINUTES)
  async processPendingSupabaseOutflow() {
    this.logger.debug('PROCESSING SUPABASE PENDING OUTFLOWS....');
    // const transactions =
    //   await this.walletService.listPayedSupabasePendingOrFailedOutflows({
    //     pagination: {
    //       order: 'OLDEST_FIRST',
    //       pagenNumber: 1,
    //       pageSize: 50,
    //     },
    //   });

    // for (const tx of transactions.data) {
    //   if (tx.metaData) {
    //     try {
    //       await axios.post(SUPABASE_RETRY_ENDPOINT, {
    //         event: 'outflow',
    //         data: tx.metaData,
    //         id: tx.id,
    //       });
    //     } catch (e) {
    //       console.log(e);
    //     }
    //   }
    // }
  }

  @Cron(EVERY_MINUTES)
  processGruppOutflowTransactions() {
    this.logger.debug('Processing Pending Grupp transactions...');
    this.gruppService.handlePendingOutflows().then(() => {
      this.logger.debug('done Processing pending Grupp transactions');
    });
  }

  @Cron(END_OF_DAY)
  dailyPayedPosCardTransactionsSettlement() {
    this.logger.debug(`Settling END_OF_DAY pos transactions...`);
    this.payedPosService
      .settlePayedPosTransactions()
      .then(() => {
        this.logger.debug('done Settling Payed POS transactions');
      })
      .catch((e) => {
        console.log(e);
      });
  }

  @Cron(END_OF_DAY)
  dailyIposCardTransactionsSettlement() {
    this.logger.debug(`Settling END_OF_DAY IPOS transactions...`);
    this.iposUtilService
      .settleIposTransactions({
        settlementFrequency: IPOS_SETTLEMENT_FREQUENCY.END_OF_DAY,
      })
      .then(() => {
        this.logger.debug('done Settling IPOS transactions');
      })
      .catch((e) => {
        console.log(e);
      });
  }

  @Cron('50 23 * * *')
  storeRevstackWalletBalance() {
    this.revstackWalletService
      .storeBalance()
      .then(() => {
        this.logger.log('Revstack Virtual Sync complete');
      })
      .catch((e) => {
        console.log(e);
      });
  }

  @Cron(EVERY_15_MINUTES)
  handleBulkExpirePaymentRequests() {
    this.logger.debug(`UPDATING EXPIRED PAYMENT REQUESTS...`);
    this.sterlingService
      .bulkExpirePaymentRequests()
      .then(() => {
        this.logger.debug('<<<< DONE EXPIRING PAYMENT REQUESTS >>>');
      })
      .catch((e) => {
        console.log(e);
      });
  }

  @Cron(EVERY_10_MINUTES)
  handleMonthlyLittleStatement() {
    const date = new Date();
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
    this.logger.debug('PING:: LITTLE MONTLY PARENT STATEMENT..');
    if (!this.statementInProgress) {
      if (date.getDate() == firstDay.getDate()) {
        this.logger.debug(`LITTLE MONTLY PARENT STATEMENT...`);
        this.statementInProgress = true;
        this.statementService
          .generateLittleMonthlyPaymentAndSendToParents()
          .then((completed) => {
            if (completed)
              this.logger.log('Statement for the month sent out successfully.');
          })
          .catch((e) => {
            this.logger.error(e);
          });
      }
    } else {
      const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      if (date.getDate() == lastDay.getDate()) this.statementInProgress = false;
    }
  }

  @Cron(END_OF_DAY)
  dailyVirtualAccountSettlement() {
    this.logger.debug(`Settling END_OF_DAY VIRTUAL-ACCOUNT transactions...`);
    this.sterlingService
      .settleVirtualAccountTransactions({
        settlementFrequency: VIRTUAL_ACCOUNT_SETTLEMENT_FREQUENCY.END_OF_DAY,
      })
      .then(() => {
        this.logger.debug(
          'done Settling END_OF_DAY VIRTUAL-ACCOUNT transactions',
        );
      })
      .catch((e) => {
        console.log(e);
      });
  }

  @Cron(SIX_HOURLY)
  sixHourlyVirtualAccountSettlement() {
    this.logger.debug(`Settling SIX_HOURLY VIRTUAL-ACCOUNT transactions...`);
    this.sterlingService
      .settleVirtualAccountTransactions({
        settlementFrequency: VIRTUAL_ACCOUNT_SETTLEMENT_FREQUENCY.SIX_HOURLY,
      })
      .then(() => {
        this.logger.debug(
          'done Settling SIX_HOURLY VIRTUAL-ACCOUNT transactions',
        );
      })
      .catch((e) => {
        console.log(e);
      });
  }

  @Cron(EVERY_10_MINUTES)
  tenMinutesVirtualAccountSettlement() {
    this.logger.debug(
      `Settling EVERY_10_MINUTES VIRTUAL-ACCOUNT transactions...`,
    );
    this.sterlingService
      .settleVirtualAccountTransactions({
        settlementFrequency:
          VIRTUAL_ACCOUNT_SETTLEMENT_FREQUENCY.EVERY_TEN_MINUTES,
      })
      .then(() => {
        this.logger.debug(
          'done Settling EVERY_10_MINUTES VIRTUAL-ACCOUNT transactions',
        );
      })
      .catch((e) => {
        console.log(e);
      });
  }

  @Cron(END_OF_DAY)
  dailySchoolInvoiceSettlement() {
    this.logger.debug(
      `Settling END_OF_DAY SCHOOL PENDING INVOICE transactions...`,
    );
    this.schoolInvoiceService
      .invoiceJobToCheckingOutstanding()
      .then(() => {
        this.logger.debug(
          'done Settling END_OF_DAY SCHOOL PENDING INVOICE transactions',
        );
      })
      .catch((e) => {
        console.log(e);
      });
  }

  @Cron(THREE_HOURLY)
  threeHourlyLittleWalletCardSettlement() {
    this.logger.debug(
      `Running THREE_HOURLY New Card Payment transactions...`,
    );
    this.littleWalletService.littleCardNewPaymentJob()
    .then(() => {
      this.logger.debug(
        'done Settling THREE_HOURLY New Card Payment transactions',
      );
    })
    .catch((e) => { console.log(e); });
  }

  @Cron(EVERY_4_MINUTES_POS_JOB_1)
  posNFCTransactionsJob1() {
    if(this.posJob1Inprogress) {
      return;
    }

    this.posJob1Inprogress = true;

    this.logger.debug(
      `Settling POS NFC CHARGE JOB_1 transactions...`,
    );
    this.asyncPosService
      .handlePosJob({
        pageSize: 50,
        jobTag: 'JOB_1'
      })
      .then(() => {
        this.logger.debug(
          'done Settling POS NFC CHARGE JOB_1 transactions',
        );

        this.posJob1Inprogress = false;
      })
      .catch((e) => {
        console.log(e);
        this.posJob1Inprogress = false;
      });
  }

  @Cron(EVERY_5_MINUTES_POS_JOB_2)
  posNFCTransactionsJob2() {
    if(this.posJob2InProgress) {
      return;
    }

    this.posJob2InProgress = true;

    this.logger.debug(
      `Settling POS NFC CHARGE JOB_2 transactions...`,
    );
    this.asyncPosService
      .handlePosJob({
        pageSize: 50,
        jobTag: 'JOB_2'
      })
      .then(() => {
        this.logger.debug(
          'done Settling POS NFC CHARGE JOB_2 transactions',
        );
        this.posJob2InProgress = false;
      })
      .catch((e) => {
        console.log(e);
        this.posJob2InProgress = true;
      });
  }

  @Cron(EVERY_6_MINUTES_POS_JOB_3)
  posNFCTransactionsJob3() {
    if(this.posJob3InProgress) {
      return;
    }

    this.posJob3InProgress = true;

    this.logger.debug(
      `Settling POS NFC CHARGE JOB_3 transactions...`,
    );
    this.asyncPosService
      .handlePosJob({
        pageSize: 50,
        jobTag: 'JOB_3'
      })
      .then(() => {
        this.logger.debug(
          'done Settling POS NFC CHARGE JOB_3 transactions',
        );
        this.posJob3InProgress = false;

      })
      .catch((e) => {
        console.log(e);
        this.posJob3InProgress = false;
      });
  }

  // @Cron(EVERY_5_MINUTES)
  // // @Cron(EVERY_HALF_MINUTES)
  // async fundBaseWallet() {
  //   this.logger.debug(
  //     `FUNING GROUP BASE WALLET...`,
  //   );
  //   const balance = await this.gruppService.getWalletBalance();
  //   const accountNumber = '1030056804';
  //   const accountName = 'GRUPP-henry nnalue';
  //   const bankCode = '090110';
  //   const bankName = 'VFD MFB';

  //   console.log('GRUPP BALANCE RESPONSE', balance)

  //   if(balance.data.balance < 6000000) {
  //     const ref = Math.floor(Math.random() * 10000000000);
  //     console.log('GRUPP BALANCE', balance)
  //     this.payedService.initiateTransafer({
  //       payload: {
  //         account_name: accountName,
  //         account_number: accountNumber,
  //         bank_code: bankCode,
  //         bank_name: bankName,
  //         amount: 4900000,
  //         reference: `${accountNumber}___${ref}`,
  //         narration:
  //           `Base wallet Top up to ${accountNumber}`,
  //       },
  //       provider: 'payed'
  //     })
  //       .then(() => {
  //         this.logger.debug(
  //           'Done FUNING GROUP BASE WALLET...',
  //         );
  //       })
  //       .catch((e) => {
  //         console.log(e);
  //       });
  //   }
    
  // }

  // @Cron(TEST_CRON_TIME)
  // async updatedb() {
  //   this.logger.debug('Updating organization shortcode...');

  //   if (this.pageNumber > 1 || this.migrationInProgress) {
  //     return;
  //   }

  //   this.migrationInProgress = true;

  //   if (!this.dbConnected) {
  //     await this.readycashService.connectDb();
  //     this.dbConnected = true;
  //   }

  //   function delay(time: number) {
  //     return new Promise((resolve) => setTimeout(resolve, time));
  //   }

  //   const organizations = await this.organizationRepo.findAll();
  //   let i = 0;

  //   for (const org of organizations) {
  //     console.log('Updateing...', i);
  //     org.shortCode = `IDB-${new Date().getTime()}`;
  //     await org.save();
  //     await delay(500);
  //     i += 1;
  //   }
  // }
}
