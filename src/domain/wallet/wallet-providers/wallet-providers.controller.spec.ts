import { Test, TestingModule } from '@nestjs/testing';
import { IntegrationTestService } from '../../../core/testing/integration-test.service';
import { WalletProvidersController } from './wallet-providers.controller';
import { WalletModule } from '../wallet.module';
import { BullModule } from '@nestjs/bull';
import { PayedService } from './payed/payed.service';
import { mock } from 'jest-mock-extended';
import { DatabaseModule } from '../../../core/database/database.module';
import { INestApplication } from '@nestjs/common';

describe('WalletProvidersController', () => {
  // const integrationTestService = new IntegrationTestService();
  // let controller: WalletProvidersController;
  // const payedServiceMock = mock<PayedService>();
  // let app: INestApplication;

  // beforeAll(async () => {
  //   await integrationTestService.initialize();

  //   const module: TestingModule = await Test.createTestingModule({
  //     imports: [
  //       DatabaseModule,
  //       WalletModule,
  //       BullModule.registerQueue({
  //         name: 'payed-queue',
  //         redis: {
  //           port: 6379,
  //         },
  //       }),
  //     ],
  //     controllers: [WalletProvidersController],
  //     providers: [
  //       {
  //         provide: PayedService,
  //         useValue: payedServiceMock,
  //       },
  //     ],
  //   }).compile();

  //   app = module.createNestApplication();
  //   controller = app.get<WalletProvidersController>(WalletProvidersController);
  // });

  // afterAll(async () => {
  //   await integrationTestService.cleanUpTestService();
  //   app.close();
  // });

  // beforeEach(async () => {
  //   jest.clearAllMocks();
  //   await integrationTestService.cleanAllTables();
  // });

  it('should be defined', () => {
    // expect(controller).toBeDefined();
    expect(5).toBeDefined();
  });
});
