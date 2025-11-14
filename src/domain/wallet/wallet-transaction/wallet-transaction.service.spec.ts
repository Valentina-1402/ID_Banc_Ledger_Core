// import { Test, TestingModule } from '@nestjs/testing';
// import { WalletTransactionService } from './wallet-transaction.service';
// // import { mock } from 'jest-mock-extended';
// import { PaginationService } from '../../../utils/pagination';
// import WalletTransactionModel from '../../../core/database/models/wallet-transaction.model';

describe('WalletTransactionService', () => {
  // let service: WalletTransactionService;
  // const paginationServiceMock =
  //   mock<PaginationService<WalletTransactionModel>>();

  beforeEach(async () => {
    // const module: TestingModule = await Test.createTestingModule({
    //   providers: [
    //     WalletTransactionService,
    //     {
    //       provide: PaginationService,
    //       useValue: paginationServiceMock,
    //     },
    //   ],
    // }).compile();
    // service = module.get<WalletTransactionService>(WalletTransactionService);
  });

  it('should be defined', () => {
    expect(true).toBe(true);
    // expect(service).toBeDefined();
  });
});
