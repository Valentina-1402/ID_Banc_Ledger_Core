import { Test, TestingModule } from '@nestjs/testing';
import { AfrigoController } from './afrigo.controller';

describe('AfrigoController', () => {
  let controller: AfrigoController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AfrigoController],
    }).compile();

    controller = module.get<AfrigoController>(AfrigoController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
