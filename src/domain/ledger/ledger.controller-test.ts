import { Test, TestingModule } from '@nestjs/testing';
import mock from 'jest-mock-extended/lib/Mock';
import { UserService } from '../user/user.service';
import { AccountService } from './account/account.service';
import { CoaService } from './coa/coa.service';
import { LedgerController } from './ledger.controller';
import { TransactionService } from './transaction/transaction.service';

describe('LedgerController', () => {
  let controller: LedgerController;
  const userServiceMock = mock<UserService>();

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LedgerController],
      providers: [
        AccountService,
        CoaService,
        {
          provide: UserService,
          useValue: userServiceMock,
        },
        TransactionService,
      ],
    }).compile();

    controller = module.get<LedgerController>(LedgerController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
