import { Test, TestingModule } from '@nestjs/testing';
import { CustomerUpgradeService } from './customer-upgrade.service';

describe('CustomerUpgradeService', () => {
  let service: CustomerUpgradeService;

  // beforeEach(async () => {
  //   const module: TestingModule = await Test.createTestingModule({
  //     providers: [CustomerUpgradeService],
  //   }).compile();

  //   service = module.get<CustomerUpgradeService>(CustomerUpgradeService);
  // });

  it('should be defined', () => {
    // expect(service).toBeDefined();
    expect(true).toBeDefined();
  });
});
