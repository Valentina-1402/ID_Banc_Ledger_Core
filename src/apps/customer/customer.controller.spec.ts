import { Test, TestingModule } from '@nestjs/testing';
import { CustomerAppController } from './customer.controller';

describe('ServiceController', () => {
  let controller: CustomerAppController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CustomerAppController],
    }).compile();

    controller = module.get<CustomerAppController>(CustomerAppController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
