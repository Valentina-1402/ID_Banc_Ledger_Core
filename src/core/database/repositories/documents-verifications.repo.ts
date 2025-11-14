import { ModelRepository } from './repository';
import DocumentsVerificationModel from '../models/documents-verifications.model';

export class DocumentsVerificationRepository extends ModelRepository<DocumentsVerificationModel> {
  constructor() {
    super(
      DocumentsVerificationModel.name,
      DocumentsVerificationModel.tableName,
    );
    this.initFields(DocumentsVerificationModel);
  }
}
