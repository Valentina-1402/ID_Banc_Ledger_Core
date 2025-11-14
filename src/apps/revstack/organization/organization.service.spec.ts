import { Test, TestingModule } from '@nestjs/testing';
import { RevstackOrganizationService } from './organization.service';

describe('OrganizationService', () => {
  let service: RevstackOrganizationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RevstackOrganizationService],
    }).compile();

    service = module.get<RevstackOrganizationService>(
      RevstackOrganizationService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
