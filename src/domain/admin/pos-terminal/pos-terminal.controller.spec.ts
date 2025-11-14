import { Test, TestingModule } from '@nestjs/testing';
import { PosTerminalController } from './pos-terminal.controller';

describe('PosTerminalController', () => {
  let controller: PosTerminalController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PosTerminalController],
    }).compile();

    controller = module.get<PosTerminalController>(PosTerminalController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
