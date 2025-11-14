import { Test, TestingModule } from '@nestjs/testing';
import { PalmpayService } from './palmpay.service';

describe('PalmpayService', () => {
  let service: PalmpayService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PalmpayService],
    }).compile();

    service = module.get<PalmpayService>(PalmpayService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
