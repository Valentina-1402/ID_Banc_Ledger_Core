import { Test, TestingModule } from '@nestjs/testing';
import { IposService } from '../../domain/pos-terminal/ipos/ipos.service';

describe('IposService', () => {
  let service: IposService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [IposService],
    }).compile();

    service = module.get<IposService>(IposService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
