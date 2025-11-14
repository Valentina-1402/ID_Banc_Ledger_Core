import { Test, TestingModule } from '@nestjs/testing';
import { WaasController } from './waas.controller';

describe('WaasController', () => {
  let controller: WaasController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WaasController],
    }).compile();

    controller = module.get<WaasController>(WaasController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
