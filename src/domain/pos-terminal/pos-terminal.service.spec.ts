import { Test, TestingModule } from '@nestjs/testing';
import { PosTerminalService } from './pos-terminal.service';

describe('PosTeminalService', () => {
  let service: PosTerminalService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PosTerminalService],
    }).compile();

    service = module.get<PosTerminalService>(PosTerminalService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
