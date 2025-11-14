import { Test, TestingModule } from '@nestjs/testing';
import { PayedPosController } from './payed-pos.controller';

describe('PayedPosController', () => {
  let controller: PayedPosController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PayedPosController],
    }).compile();

    controller = module.get<PayedPosController>(PayedPosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
