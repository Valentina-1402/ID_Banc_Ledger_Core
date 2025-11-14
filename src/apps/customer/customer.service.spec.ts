import { Test, TestingModule } from '@nestjs/testing';
import { CustomerAppService } from './customer.service';

describe('CustomerService', () => {
  let service: CustomerAppService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CustomerAppService],
    }).compile();

    service = module.get<CustomerAppService>(CustomerAppService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
