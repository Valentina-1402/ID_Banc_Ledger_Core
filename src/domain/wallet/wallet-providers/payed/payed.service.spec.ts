import { Test, TestingModule } from '@nestjs/testing';
import { PayedService } from './payed.service';
import { mock } from 'jest-mock-extended';
import { WalletService } from '../../wallet.service';
import { INestApplication } from '@nestjs/common';
import { IntegrationTestService } from '../../../../core/testing/integration-test.service';
import { DatabaseModule } from '../../../../core/database/database.module';
import { WalletTransactionService } from '../../wallet-transaction/wallet-transaction.service';

describe('PayedService', () => {
  let service: PayedService;
  const walletServiceMock = mock<WalletService>();
  const walletTxServiceMock = mock<WalletTransactionService>();

  let app: INestApplication;

  const integrationTestService = new IntegrationTestService();

  beforeAll(async () => {
    await integrationTestService.initialize();

    const module: TestingModule = await Test.createTestingModule({
      imports: [DatabaseModule],
      providers: [
        PayedService,
        {
          provide: WalletService,
          useValue: walletServiceMock,
        },
        {
          provide: WalletTransactionService,
          useValue: walletTxServiceMock,
        },
      ],
    }).compile();

    app = module.createNestApplication();
    service = app.get<PayedService>(PayedService);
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
});
