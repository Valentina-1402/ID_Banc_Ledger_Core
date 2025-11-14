import { Test, TestingModule } from '@nestjs/testing';
import { AccountService } from '../account/account.service';
import { TransactionQueueService } from './scheduler/transaction-queue.service';
import { TransactionService } from './transaction.service';
import { INestApplication } from '@nestjs/common';
import { IntegrationTestService } from 'src/core/testing/integration-test.service';
import { DatabaseModule } from 'src/core/database/database.module';
import { mock } from 'jest-mock-extended';
import { PaginationService } from 'src/core/utils/pagination';
import JournalModel from 'src/core/database/models/journal.model';
import { JournalType } from 'src/core/types/enums';
import { v4 as uuidV4 } from 'uuid';

describe('TransactionService', () => {
  let service: TransactionService;
  let app: INestApplication;
  const accountServiceMock = mock<AccountService>();
  const txQServiceMock = mock<TransactionQueueService>();
  const journalPaginationServiceMock = mock<PaginationService<JournalModel>>();

  const integrationTestService = new IntegrationTestService();

  beforeAll(async () => {
    await integrationTestService.initialize();

    const module: TestingModule = await Test.createTestingModule({
      imports: [DatabaseModule],
      providers: [
        {
          provide: AccountService,
          useValue: accountServiceMock,
        },

        {
          provide: TransactionQueueService,
          useValue: txQServiceMock,
        },

        {
          provide: PaginationService<JournalModel>,
          useValue: journalPaginationServiceMock,
        },

        TransactionService,
      ],
    }).compile();

    app = module.createNestApplication();
    service = app.get<TransactionService>(TransactionService);
  });

  afterAll(async () => {
    await integrationTestService.cleanUpTestService();
    app.close();
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    await integrationTestService.cleanAllTables();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createTransaction', () => {
    it('should fail when sumOfCredits != sumOfDebits', async () => {
      const input = {
        entries: [
          {
            accountNumber: '1234567890',
            amount: 20,
            type: JournalType.CREDIT,
            memo: 'Test transaction',
            ownerId: 'some-id',
            organizationId: 'some-org-id',
          },
          {
            accountNumber: '01237463490',
            amount: 10,
            type: JournalType.CREDIT,
            memo: 'Test transaction',
            ownerId: 'some-id',
            organizationId: 'some-org-id',
          },
        ],
      };

      let errMsg = '';

      try {
        await service.createTransaction(input);
      } catch (e) {
        errMsg = e.validationErrors[0].description;
      }

      expect(errMsg).toEqual('Invalid Transaction Amounts');
    });
  });

  it('should fail when fund is insufficient', async () => {
    const input = {
      entries: [
        {
          accountNumber: '01237463490',
          amount: 20,
          type: JournalType.DEBIT,
          memo: 'Test transaction',
          ownerId: 'some-id',
          organizationId: 'some-org-id',
        },
        {
          accountNumber: '1234567890',
          amount: 20,
          type: JournalType.CREDIT,
          memo: 'Test transaction',
          ownerId: 'some-id',
          organizationId: 'some-org-id',
        },
      ],
    };
    const mockAccount = {
      accountNumber: '01237463490',
      book: 'Asset',
      particular: 'Good particular',
      currentActiveBlockId: uuidV4(),
      balance: 10,
      label: 'A1',
      blockCount: 1,
      id: uuidV4(),
      createdAt: new Date().getTime().toString(),
    };

    let errMsg = '';

    jest.spyOn(accountServiceMock, 'getAccount').mockResolvedValue(mockAccount);

    try {
      await service.createTransaction(input);
    } catch (e) {
      console.log(e);
      errMsg = e.validationErrors[0].description;
    }

    expect(errMsg).toEqual(
      `Insufficient fund on account ${mockAccount.accountNumber}`,
    );
  });
});
