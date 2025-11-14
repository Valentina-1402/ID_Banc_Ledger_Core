import { Test, TestingModule } from '@nestjs/testing';
import { SterlingService } from './sterling.service';

describe('SterlingService', () => {
  let service: SterlingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SterlingService],
    }).compile();

    service = module.get<SterlingService>(SterlingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
