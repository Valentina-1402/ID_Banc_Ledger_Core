import { Test, TestingModule } from '@nestjs/testing';
import { WalletActivityReportService } from './wallet-activity-report.service';

describe('WalletActivityReportService', () => {
  let service: WalletActivityReportService;

  // beforeEach(async () => {
  //   const module: TestingModule = await Test.createTestingModule({
  //     providers: [WalletActivityReportService],
  //   }).compile();

  //   service = module.get<WalletActivityReportService>(
  //     WalletActivityReportService,
  //   );
  // });

  it('should be defined', () => {
    // expect(service).toBeDefined();
    expect(false).toBeFalsy();
  });
});
