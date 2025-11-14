import { Test, TestingModule } from '@nestjs/testing';
import { TransactionLimitController } from './transaction-limit.controller';

describe('TransactionLimitController', () => {
  let controller: TransactionLimitController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransactionLimitController],
    }).compile();

    controller = module.get<TransactionLimitController>(TransactionLimitController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
