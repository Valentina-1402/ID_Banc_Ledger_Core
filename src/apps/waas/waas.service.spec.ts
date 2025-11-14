import { Test, TestingModule } from '@nestjs/testing';
import { WaasService } from './waas.service';

describe('WaasService', () => {
  let service: WaasService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [WaasService],
    }).compile();

    service = module.get<WaasService>(WaasService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
