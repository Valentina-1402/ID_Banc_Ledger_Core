import { Test, TestingModule } from '@nestjs/testing';
import { LittleController } from './little.controller';

describe('LittleController', () => {
  let controller: LittleController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LittleController],
    }).compile();

    controller = module.get<LittleController>(LittleController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
