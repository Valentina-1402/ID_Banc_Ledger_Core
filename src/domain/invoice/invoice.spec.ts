import { INestApplication } from '@nestjs/common';
import { InvoiceService } from './invoice.service';
import { IntegrationTestService } from 'src/core/testing/integration-test.service';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseModule } from 'src/core/database/database.module';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from '../user/user.module';
import { InvoiceProviders } from './invoice.provider';

describe('InvoiceService', () => {
  let invoiceService: InvoiceService;
  let app: INestApplication;
  const integrationTestService = new IntegrationTestService();

  beforeAll(async () => {
    await integrationTestService.initialize();

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        DatabaseModule,
        ConfigModule.forRoot({ isGlobal: true }),
        UserModule,
      ],
      providers: [...InvoiceProviders],
    }).compile();

    app = module.createNestApplication();
    invoiceService = app.get<InvoiceService>(InvoiceService);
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
    expect(invoiceService).toBeDefined();
  });
});
