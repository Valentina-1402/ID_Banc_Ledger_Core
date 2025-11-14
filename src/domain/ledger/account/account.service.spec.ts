import { Test, TestingModule } from '@nestjs/testing';
import { CoaService } from '../coa/coa.service';
import { AccountService } from './account.service';
import { IntegrationTestService } from 'src/core/testing/integration-test.service';
import { DatabaseModule } from 'src/core/database/database.module';
import { UserModule } from 'src/domain/user/user.module';
import { mock } from 'jest-mock-extended';
import { INestApplication } from '@nestjs/common';
import { LedgerAccountType } from 'src/core/types/enums';
import { v4 as uuidV4 } from 'uuid';
import { sequelizeFactory } from 'src/core/database/util';
// import { AccountBlockRepository } from 'src/core/database/repositories/account-block.repo';
import { LedgerAccountRepository } from 'src/core/database/repositories/ledger-account.repo';
import { AppInputException } from 'src/core/exceptions';
import { AccountBlockRepository } from 'src/core/database/repositories/account-block.repo';

function extractErrorMessage(error: AppInputException): string {
  if (error.validationErrors[0]) {
    return error.validationErrors[0].description;
  }
  const errMsg = error.message;

  if (errMsg.includes('(') && errMsg.includes(')')) {
    return errMsg.split('(')[1].split(')')[0] ?? '';
  }

  return errMsg;
}

describe('AccountService', () => {
  let service: AccountService;
  let app: INestApplication;
  const coaServiceMock = mock<CoaService>();

  const integrationTestService = new IntegrationTestService();

  beforeAll(async () => {
    await integrationTestService.initialize();

    const module: TestingModule = await Test.createTestingModule({
      imports: [DatabaseModule, UserModule],
      providers: [
        {
          provide: CoaService,
          useValue: coaServiceMock,
        },

        AccountService,
      ],
    }).compile();

    app = module.createNestApplication();
    service = app.get<AccountService>(AccountService);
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

  describe('createAccount', () => {
    it('should create an account with default parameters', async () => {
      const params = {
        ownerId: uuidV4(),
        name: 'Test Account',
      };

      const accountNumber = '1234567890';

      jest.spyOn(coaServiceMock, 'createAccount').mockResolvedValueOnce({
        id: uuidV4(),
        accountNumber,
      });

      const result = await service.createAccount(params);

      expect(result).toEqual({
        accountNumber,
      });
      expect(coaServiceMock.createAccount).toHaveBeenCalledWith({
        type: LedgerAccountType.ASSET,
        name: params.name,
        description: 'Asset Account',
      });
    });
  });

  describe('initializeNewBlock', () => {
    it('should fail with account is invalid', async () => {
      const dbTransaction = await sequelizeFactory().transaction();
      let errorMsg = '';
      try {
        await service.initializeNewBlock(
          {
            accountNumber: '1234',
          },
          dbTransaction,
        );
      } catch (e) {
        errorMsg = extractErrorMessage(e);
        await dbTransaction.commit();
      }
      expect(errorMsg).toEqual('Invalid account Number');
    });
    it('should fail with an invalid active block', async () => {
      const params = {
        ownerId: uuidV4(),
        name: 'Test Account',
      };
      const accountNumber = '1234567890';
      jest.spyOn(coaServiceMock, 'createAccount').mockResolvedValueOnce({
        id: uuidV4(),
        accountNumber,
      });
      await service.createAccount(params);
      const dbTransaction = await sequelizeFactory().transaction();
      let errorMsg = '';
      const ledgerAccountRepo = new LedgerAccountRepository();
      const ledgerAccount = await ledgerAccountRepo.findOne({
        where: {
          accountNumber: accountNumber,
        },
      });
      if (ledgerAccount) {
        ledgerAccount.set('currentActiveBlockId', uuidV4());
        await ledgerAccount.save();
      }
      try {
        await service.initializeNewBlock(
          {
            accountNumber,
          },
          dbTransaction,
        );
      } catch (e) {
        errorMsg = e.validationErrors[0].description;
      }

      await dbTransaction.commit();

      expect(ledgerAccount).toBeDefined();
      expect(errorMsg).toEqual('Invalid block');
    });

    it('should not create a new block when the transactionsCount < blockSize', async () => {
      const params = {
        ownerId: uuidV4(),
        name: 'Test Account',
      };
      const accountNumber = '1234567890';
      jest.spyOn(coaServiceMock, 'createAccount').mockResolvedValueOnce({
        id: uuidV4(),
        accountNumber,
      });
      await service.createAccount(params);
      const dbTransaction = await sequelizeFactory().transaction();
      let oldBlockId = '';
      let newBlockId = '';

      const ledgerAccountRepo = new LedgerAccountRepository();
      let ledgerAccount = await ledgerAccountRepo.findOne({
        where: {
          accountNumber: accountNumber,
        },
      });
      if (ledgerAccount) {
        oldBlockId = ledgerAccount.dataValues.currentActiveBlockId;
      }

      await service.initializeNewBlock(
        {
          accountNumber,
        },
        dbTransaction,
      );

      await dbTransaction.commit();

      ledgerAccount = await ledgerAccountRepo.findOne({
        where: {
          accountNumber: accountNumber,
        },
      });

      if (ledgerAccount) {
        newBlockId = ledgerAccount.dataValues.currentActiveBlockId;
      }

      expect(oldBlockId).toBeDefined();
      expect(newBlockId).toBeDefined();
      expect(oldBlockId).toEqual(newBlockId);
    });

    it('should successfully create a new block when the transactionsCount >= blockSize', async () => {
      const params = {
        ownerId: uuidV4(),
        name: 'Test Account',
      };
      const accountNumber = '1234567890';
      jest.spyOn(coaServiceMock, 'createAccount').mockResolvedValueOnce({
        id: uuidV4(),
        accountNumber,
      });
      await service.createAccount(params);
      let oldBlockId = '';
      let newBlockId = '';

      const ledgerAccountRepo = new LedgerAccountRepository();
      let ledgerAccount = await ledgerAccountRepo.findOne({
        where: {
          accountNumber: accountNumber,
        },
      });

      if (ledgerAccount) {
        oldBlockId = ledgerAccount.dataValues.currentActiveBlockId;
        const accountBlockRepo = new AccountBlockRepository();
        const oldBlock = await accountBlockRepo.findByPk(oldBlockId);

        if (oldBlock) {
          oldBlock.set('transactionsCount', 50);
          await oldBlock.save();
        }
      }

      const dbTransaction = await sequelizeFactory().transaction();

      await service.initializeNewBlock(
        {
          accountNumber,
        },
        dbTransaction,
      );

      await dbTransaction.commit();

      ledgerAccount = await ledgerAccountRepo.findOne({
        where: {
          accountNumber: accountNumber,
        },
      });

      if (ledgerAccount) {
        newBlockId = ledgerAccount.dataValues.currentActiveBlockId;
      }

      console.log(oldBlockId, newBlockId);

      expect(oldBlockId).toBeDefined();
      expect(newBlockId).toBeDefined();
      expect(oldBlockId).not.toEqual(newBlockId);
    });
    // it('should initialize new account block', async () => {});
  });
});
