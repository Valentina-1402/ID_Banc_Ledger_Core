import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';

import { APP_REPOSITORIES } from 'src/core/constants';
import { DocumentsVerificationRepository } from 'src/core/database/repositories/documents-verifications.repo';
import {
  DOCUMENT_VERIFICATION_STATUS,
  DOCUMENT_VERIFICATION_TYPE,
} from 'src/core/types/enums/kyc.service.enums';

@Injectable()
export class DocumentsVerificationsRepo {
  constructor(
    @Inject(APP_REPOSITORIES.DOCUMENTS_VERIFICATIONS)
    private readonly documentVerificationRepository: DocumentsVerificationRepository,
  ) {}

  async saveDocumentVerification(params: {
    customerReference: string;
    documentType: DOCUMENT_VERIFICATION_TYPE;
    documentNumber: string;
    status: DOCUMENT_VERIFICATION_STATUS;
    externalServiceResponse: string;
  }) {
    try {
      //console.log(params);
      const documentVerification =
        await this.documentVerificationRepository.create({
          ...params,
        });
      return documentVerification;
    } catch (error) {
      //console.log(error);
      throw new InternalServerErrorException(error.errors[0].message);
    }
  }

  async getDocumentVerification(params: {
    customerReference: string;
    documentType: DOCUMENT_VERIFICATION_TYPE;
    documentNumber: string;
    status: DOCUMENT_VERIFICATION_STATUS;
  }) {
    try {
      const documentVerification =
        await this.documentVerificationRepository.findOne({
          where: { ...params },
        });
      return documentVerification;
    } catch (error) {
      console.log(error);
      throw new InternalServerErrorException(error.errors[0].message);
    }
  }

  async updateDocumentVerificationStatus(params: {
    customerReference: string;
    documentType: DOCUMENT_VERIFICATION_TYPE;
    documentNumber: string;
    status: DOCUMENT_VERIFICATION_STATUS;
    externalServiceResponse: string;
  }) {
    try {
      const documentVerification =
        await this.documentVerificationRepository.findOne({
          where: {
            customerReference: params.customerReference,
            documentType: params.documentType,
            documentNumber: params.documentNumber,
          },
        });
      if (!documentVerification) {
        throw new NotFoundException('Document verification not found');
      }
      documentVerification.set({
        status: params.status,
        externalServiceResponse: params.externalServiceResponse,
      });
      await documentVerification.save();
      return documentVerification;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new NotFoundException(error.message);
      }
      throw new InternalServerErrorException(error.errors[0].message);
    }
  }
}
