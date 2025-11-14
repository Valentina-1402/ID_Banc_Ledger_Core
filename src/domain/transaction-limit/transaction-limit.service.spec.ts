import { Test, TestingModule } from '@nestjs/testing';
import { TransactionLimitService } from './transaction-limit.service';

describe('TransactionLimitService', () => {
  let service: TransactionLimitService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TransactionLimitService],
    }).compile();

    service = module.get<TransactionLimitService>(TransactionLimitService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
