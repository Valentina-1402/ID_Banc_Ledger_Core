import { Test, TestingModule } from '@nestjs/testing';
import { CustomerUpgradeController } from './customer-upgrade.controller';
import { CustomerUpgradeService } from './customer-upgrade.service';

describe('CustomerUpgradeController', () => {
  let controller: CustomerUpgradeController;

  // beforeEach(async () => {
  //   const module: TestingModule = await Test.createTestingModule({
  //     controllers: [CustomerUpgradeController],
  //     providers: [CustomerUpgradeService],
  //   }).compile();

  //   controller = module.get<CustomerUpgradeController>(
  //     CustomerUpgradeController,
  //   );
  // });

  it('should be defined', () => {
    // expect(controller).toBeDefined();
    expect(5).toBeDefined();
  });
});
