import { Test, TestingModule } from '@nestjs/testing';
import { RevstackController } from './revstack.controller';

describe('RevstackController', () => {
  let controller: RevstackController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RevstackController],
    }).compile();

    controller = module.get<RevstackController>(RevstackController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
