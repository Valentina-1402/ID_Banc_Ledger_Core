import { Test, TestingModule } from '@nestjs/testing';
import { WalletOverdraftService } from './wallet-overdraft.service';

describe('WalletOverdraftService', () => {
  let service: WalletOverdraftService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [WalletOverdraftService],
    }).compile();

    service = module.get<WalletOverdraftService>(WalletOverdraftService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
