import { Test, TestingModule } from '@nestjs/testing';
import { RevstackService } from './revstack.service';

describe('RevstackService', () => {
  let service: RevstackService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RevstackService],
    }).compile();

    service = module.get<RevstackService>(RevstackService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
