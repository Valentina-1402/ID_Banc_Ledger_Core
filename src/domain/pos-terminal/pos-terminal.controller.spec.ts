import { Test, TestingModule } from '@nestjs/testing';
import { PosTeminalController } from './pos-terminal.controller';

describe('PosTeminalController', () => {
  let controller: PosTeminalController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PosTeminalController],
    }).compile();

    controller = module.get<PosTeminalController>(PosTeminalController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
