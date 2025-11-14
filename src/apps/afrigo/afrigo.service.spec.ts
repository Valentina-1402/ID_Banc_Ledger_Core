import { Test, TestingModule } from '@nestjs/testing';
import { AfrigoService } from './afrigo.service';

describe('AfrigoService', () => {
  let service: AfrigoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AfrigoService],
    }).compile();

    service = module.get<AfrigoService>(AfrigoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
