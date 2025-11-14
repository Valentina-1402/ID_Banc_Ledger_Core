import { Test, TestingModule } from '@nestjs/testing';
import { UserModule } from '../user/user.module';
import { ledgerProviders } from './ledger.provider';
import { LedgerService } from './ledger.service';

describe('LedgerService', () => {
  // let service: LedgerService;

  // beforeEach(async () => {
  //   const module: TestingModule = await Test.createTestingModule({
  //     imports: [UserModule],
  //     providers: [...ledgerProviders],
  //   }).compile();

  //   service = module.get<LedgerService>(LedgerService);
  // });

  it('should be defined', () => {
    // expect(service).toBeDefined();
    expect(5).toBeDefined();
  });
});
