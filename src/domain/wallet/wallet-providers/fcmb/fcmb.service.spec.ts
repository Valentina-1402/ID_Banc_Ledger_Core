import { Test, TestingModule } from '@nestjs/testing';
import { FcmbService } from './fcmb.service';

describe('FcmbService', () => {
  let service: FcmbService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FcmbService],
    }).compile();

    service = module.get<FcmbService>(FcmbService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
