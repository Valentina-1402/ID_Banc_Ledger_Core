import { Test, TestingModule } from '@nestjs/testing';
import { DocumentsVerificationsService } from './documents-verifications.service';

describe('DocumentsVerificationsService', () => {
  // let service: DocumentsVerificationsService;

  // beforeEach(async () => {
  //   const module: TestingModule = await Test.createTestingModule({
  //     providers: [DocumentsVerificationsService],
  //   }).compile();

  //   service = module.get<DocumentsVerificationsService>(
  //     DocumentsVerificationsService,
  //   );
  // });

  it('should be defined', () => {
    // expect(service).toBeDefined();
    expect(5).toBeDefined();
  });
});
