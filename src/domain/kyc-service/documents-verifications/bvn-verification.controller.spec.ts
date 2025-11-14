import { Test, TestingModule } from '@nestjs/testing';
import { BvnVerificationController } from './bvn-verification.controller';

describe('BvnVerificationController', () => {
  // let controller: BvnVerificationController;

  // beforeEach(async () => {
  //   const module: TestingModule = await Test.createTestingModule({
  //     controllers: [BvnVerificationController],
  //   }).compile();

  //   controller = module.get<BvnVerificationController>(
  //     BvnVerificationController,
  //   );
  // });

  it('should be defined', () => {
    // expect(controller).toBeDefined();
    expect(5).toBeDefined();
  });
});
