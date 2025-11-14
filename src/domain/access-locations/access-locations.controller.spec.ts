import { Test, TestingModule } from '@nestjs/testing';
import { AccessLocationsController } from './access-locations.controller';
import { AccessLocationsService } from './access-locations.service';

describe('AccessLocationsController', () => {
  let controller: AccessLocationsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AccessLocationsController],
      providers: [AccessLocationsService],
    }).compile();

    controller = module.get<AccessLocationsController>(
      AccessLocationsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
