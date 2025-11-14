import { Injectable } from '@nestjs/common';
import {
  BvnVerificationInitializationDto,
  SendBvnVerificationCodeDto,
  VerifyBvnDto,
} from './dto/bvn.dto';

import { DocumentsVerificationsRepo } from './documents-verifications.repository';
import {
  DOCUMENT_VERIFICATION_STATUS,
  DOCUMENT_VERIFICATION_TYPE,
} from 'src/core/types/enums/kyc.service.enums';
import { MonoLookupService } from '../services/mono-lookup.service';

@Injectable()
export class BvnVerificationService {
  constructor(
    private monoLookupService: MonoLookupService,
    private documentsVerificationRepository: DocumentsVerificationsRepo,
  ) {}

  async initiateBvnVerification(params: BvnVerificationInitializationDto) {
    const documentVerification =
      await this.documentsVerificationRepository.getDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.BVN,
        documentNumber: params.bvn,
        status: DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL,
      });
    if (documentVerification) {
      return documentVerification;
    }
    const monoResponse = await this.monoLookupService.initiateBvnVerification(
      params.bvn,
    );
    const createdDocumentVerification =
      await this.documentsVerificationRepository.saveDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.BVN,
        documentNumber: params.bvn,
        status: DOCUMENT_VERIFICATION_STATUS.PENDING,
        externalServiceResponse: monoResponse,
      });
    return createdDocumentVerification;
  }

  async sendVerificationCode(params: SendBvnVerificationCodeDto) {
    const documentVerification =
      await this.documentsVerificationRepository.getDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.BVN,
        documentNumber: params.bvn,
        status: DOCUMENT_VERIFICATION_STATUS.PROCESSING,
      });
    if (documentVerification) {
      return documentVerification;
    }
    const dataToSend: {
      method: string;
      xSessionId: string;
      phone_number?: string;
    } = {
      method: params.method,
      xSessionId: params.xSessionId,
    };
    if (params.phoneNumber) {
      dataToSend.phone_number = params.phoneNumber;
    }
    const monoResponse = await this.monoLookupService.sendBvnVerificationCode(
      dataToSend,
    );
    const updatedDocumentsVerification =
      await this.documentsVerificationRepository.updateDocumentVerificationStatus(
        {
          customerReference: params.customerReference,
          documentType: DOCUMENT_VERIFICATION_TYPE.BVN,
          documentNumber: params.bvn,
          status: DOCUMENT_VERIFICATION_STATUS.PROCESSING,
          externalServiceResponse: monoResponse,
        },
      );
    return updatedDocumentsVerification;
  }

  async verifyBvn(params: VerifyBvnDto) {
    const documentVerification =
      await this.documentsVerificationRepository.getDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.BVN,
        documentNumber: params.bvn,
        status: DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL,
      });
    if (documentVerification) {
      return documentVerification;
    }
    const monoResponse = await this.monoLookupService.verifyBvn({
      xSessionId: params.xSessionId,
      otp: params.otp,
    });
    const data = {
      customerReference: params.customerReference,
      documentType: DOCUMENT_VERIFICATION_TYPE.BVN,
      documentNumber: params.bvn,
      status: DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL,
      externalServiceResponse: monoResponse,
    };
    if (monoResponse.status != 'successful') {
      data.status = DOCUMENT_VERIFICATION_STATUS.UNSUCCESSFUL;
    }
    const updatedDocumentsVerification =
      await this.documentsVerificationRepository.updateDocumentVerificationStatus(
        data,
      );
    return updatedDocumentsVerification;
  }
}
