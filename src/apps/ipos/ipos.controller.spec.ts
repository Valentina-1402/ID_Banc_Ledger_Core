import { Test, TestingModule } from '@nestjs/testing';
import { IposController } from './ipos.controller';

describe('IposController', () => {
  let controller: IposController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [IposController],
    }).compile();

    controller = module.get<IposController>(IposController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
