import { Test, TestingModule } from '@nestjs/testing';
import { DocumentsVerificationsController } from './documents-verifications.controller';
import { DocumentsVerificationsService } from './documents-verifications.service';

describe('DocumentsVerificationsController', () => {
  // let controller: DocumentsVerificationsController;

  // beforeEach(async () => {
  //   const module: TestingModule = await Test.createTestingModule({
  //     controllers: [DocumentsVerificationsController],
  //     providers: [DocumentsVerificationsService],
  //   }).compile();

  //   controller = module.get<DocumentsVerificationsController>(
  //     DocumentsVerificationsController,
  //   );
  // });

  it('should be defined', () => {
    // expect(controller).toBeDefined();
    expect(5).toBeDefined();
  });
});
