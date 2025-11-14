import { Test, TestingModule } from '@nestjs/testing';
import { CustomerAppWalletService } from './wallet.service';

describe('WalletService', () => {
  let service: CustomerAppWalletService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CustomerAppWalletService],
    }).compile();

    service = module.get<CustomerAppWalletService>(CustomerAppWalletService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
