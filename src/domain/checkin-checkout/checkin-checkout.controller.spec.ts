import { Test, TestingModule } from '@nestjs/testing';
import { CheckinCheckoutController } from './checkin-checkout.controller';

describe('CheckinCheckoutController', () => {
  let controller: CheckinCheckoutController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CheckinCheckoutController],
    }).compile();

    controller = module.get<CheckinCheckoutController>(
      CheckinCheckoutController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
