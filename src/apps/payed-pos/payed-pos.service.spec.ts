import { Test, TestingModule } from '@nestjs/testing';
import { PayedPosService } from './payed-pos.service';

describe('PayedPosService', () => {
  let service: PayedPosService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PayedPosService],
    }).compile();

    service = module.get<PayedPosService>(PayedPosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
