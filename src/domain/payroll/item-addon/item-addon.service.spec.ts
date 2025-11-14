import { Test, TestingModule } from '@nestjs/testing';
import { ItemAddonService } from './item-addon.service';

describe('ItemAddonService', () => {
  let service: ItemAddonService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ItemAddonService],
    }).compile();

    service = module.get<ItemAddonService>(ItemAddonService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
