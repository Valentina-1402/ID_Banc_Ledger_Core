import { Test, TestingModule } from '@nestjs/testing';
import { CustomerAppInvoiceService } from './invoice.service';

describe('InvoiceService', () => {
  let service: CustomerAppInvoiceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CustomerAppInvoiceService],
    }).compile();

    service = module.get<CustomerAppInvoiceService>(CustomerAppInvoiceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
