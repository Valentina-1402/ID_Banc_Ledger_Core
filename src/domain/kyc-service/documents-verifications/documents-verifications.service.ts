import { Injectable } from '@nestjs/common';
import {
  AccountNumberVerificationDto,
  AddressVerificationDto,
  BvnSeamfixVerificationDto,
  CacVerificationDto,
  CompanyShareholderVerificationDto,
  DriverLicenseVerificationDto,
  GetUserAccountsWithBvnOrPhone,
  InternationalPassportVerificationDto,
  LivenessCheckSeamfixVerificationDto,
  NinOrVninVerificationDto,
  NinSeamfixVerificationDto,
  TaxIdentificationNumberVerificationDto,
  VNinSeamfixVerificationDto,
} from './dto/create-documents-verification.dto';
import { DocumentsVerificationsRepo } from './documents-verifications.repository';
import { MonoLookupService } from '../services/mono-lookup.service';
import {
  DOCUMENT_VERIFICATION_STATUS,
  DOCUMENT_VERIFICATION_TYPE,
} from 'src/core/types/enums/kyc.service.enums';
import { SeamfixLookupService } from '../services/seamfix-lookup.service';

@Injectable()
export class DocumentsVerificationsService {
  constructor(
    private monoLookupService: MonoLookupService,
    private seamfixLookupService: SeamfixLookupService,
    private documentsVerificatioRepository: DocumentsVerificationsRepo,
  ) {}

  async verifyCac(params: CacVerificationDto) {
    const documentVerification =
      await this.documentsVerificatioRepository.getDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.CAC,
        documentNumber: params.companyNameOrRcNumber,
        status: DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL,
      });
    if (documentVerification) {
      console.log('Here');
      return documentVerification;
    }
    const monoResponse = await this.monoLookupService.verifyCac(
      params.companyNameOrRcNumber,
    );
    const createdDocumentVerification =
      await this.documentsVerificatioRepository.saveDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.CAC,
        documentNumber: params.companyNameOrRcNumber,
        status:
          monoResponse.status == 'successful'
            ? DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL
            : DOCUMENT_VERIFICATION_STATUS.UNSUCCESSFUL,
        externalServiceResponse: monoResponse,
      });
    return createdDocumentVerification;
  }

  async verifyCompanyShareHolderDetails(
    params: CompanyShareholderVerificationDto,
  ) {
    const documentVerification =
      await this.documentsVerificatioRepository.getDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.SHARE_HOLDER_DETAILS,
        documentNumber: params.companyId,
        status: DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL,
      });
    if (documentVerification) {
      return documentVerification;
    }
    const monoResponse =
      await this.monoLookupService.getCompanyShareholdersDetail(
        params.companyId,
      );
    const createdDocumentVerification =
      await this.documentsVerificatioRepository.saveDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.SHARE_HOLDER_DETAILS,
        documentNumber: params.companyId,
        status:
          monoResponse.length > 0
            ? DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL
            : DOCUMENT_VERIFICATION_STATUS.UNSUCCESSFUL,
        externalServiceResponse: monoResponse,
      });
    return createdDocumentVerification;
  }

  async getUserAccountsWithBvnOrPhone(params: GetUserAccountsWithBvnOrPhone) {
    const documentVerification =
      await this.documentsVerificatioRepository.getDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.BVN360VIEW,
        documentNumber: params.number,
        status: DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL,
      });
    if (documentVerification) {
      return documentVerification;
    }
    const monoResponse = await this.monoLookupService.getUserAccounts360View({
      mode: params.mode,
      number: params.number,
    });
    const createdDocumentVerification =
      await this.documentsVerificatioRepository.saveDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.BVN360VIEW,
        documentNumber: params.number,
        status:
          monoResponse.status == 'successful'
            ? DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL
            : DOCUMENT_VERIFICATION_STATUS.UNSUCCESSFUL,
        externalServiceResponse: monoResponse,
      });
    return createdDocumentVerification;
  }

  async verifyUserAddress(params: AddressVerificationDto) {
    const documentVerification =
      await this.documentsVerificatioRepository.getDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.PREPARED_METER_NUMBER,
        documentNumber: params.meterNumber,
        status: DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL,
      });
    if (documentVerification) {
      return documentVerification;
    }
    const monoResponse = await this.monoLookupService.verifyHouseAddress({
      meter_number: params.meterNumber,
      address: params.address,
    });
    const createdDocumentVerification =
      await this.documentsVerificatioRepository.saveDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.PREPARED_METER_NUMBER,
        documentNumber: params.meterNumber,
        status:
          monoResponse.status == 'successful'
            ? DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL
            : DOCUMENT_VERIFICATION_STATUS.UNSUCCESSFUL,
        externalServiceResponse: monoResponse,
      });
    return createdDocumentVerification;
  }

  async verifyInternationalPassport(
    params: InternationalPassportVerificationDto,
  ) {
    const documentVerification =
      await this.documentsVerificatioRepository.getDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.PASSPORT,
        documentNumber: params.passportNumber,
        status: DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL,
      });
    if (documentVerification) {
      return documentVerification;
    }
    const monoResponse =
      await this.monoLookupService.verifyInternationalPassport({
        passport_number: params.passportNumber,
        last_name: params.lastName,
      });
    const createdDocumentVerification =
      await this.documentsVerificatioRepository.saveDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.PASSPORT,
        documentNumber: params.passportNumber,
        status:
          monoResponse.status == 'successful'
            ? DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL
            : DOCUMENT_VERIFICATION_STATUS.UNSUCCESSFUL,
        externalServiceResponse: monoResponse,
      });
    return createdDocumentVerification;
  }

  async verifyTaxIdentificationNumber(
    params: TaxIdentificationNumberVerificationDto,
  ) {
    const documentVerification =
      await this.documentsVerificatioRepository.getDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.TIN,
        documentNumber: params.tinNumber,
        status: DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL,
      });
    if (documentVerification) {
      return documentVerification;
    }
    const monoResponse =
      await this.monoLookupService.verifyTaxIdentificationNumber({
        tin_number: params.tinNumber,
      });
    const createdDocumentVerification =
      await this.documentsVerificatioRepository.saveDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.TIN,
        documentNumber: params.tinNumber,
        status:
          monoResponse.status == 'successful'
            ? DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL
            : DOCUMENT_VERIFICATION_STATUS.UNSUCCESSFUL,
        externalServiceResponse: monoResponse,
      });
    return createdDocumentVerification;
  }

  async verifyDriverLicense(params: DriverLicenseVerificationDto) {
    const documentVerification =
      await this.documentsVerificatioRepository.getDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.DRIVER_LICENSE,
        documentNumber: params.licenseNumber,
        status: DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL,
      });
    if (documentVerification) {
      return documentVerification;
    }
    const monoResponse = await this.monoLookupService.verifyDriverLicense({
      last_name: params.lastName,
      first_name: params.firstName,
      license_number: params.licenseNumber,
      date_of_birth: params.dateOfBirth,
    });
    const createdDocumentVerification =
      await this.documentsVerificatioRepository.saveDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.DRIVER_LICENSE,
        documentNumber: params.licenseNumber,
        status:
          monoResponse.status == 'successful'
            ? DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL
            : DOCUMENT_VERIFICATION_STATUS.UNSUCCESSFUL,
        externalServiceResponse: monoResponse,
      });
    return createdDocumentVerification;
  }

  async verifyNinOrVnin(params: NinOrVninVerificationDto) {
    const documentVerification =
      await this.documentsVerificatioRepository.getDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.NIN,
        documentNumber: params.ninOrVnin,
        status: DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL,
      });
    if (documentVerification) {
      return documentVerification;
    }
    const monoResponse = await this.monoLookupService.verifyNinOrVnin(
      params.ninOrVnin,
    );
    const createdDocumentVerification =
      await this.documentsVerificatioRepository.saveDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.NIN,
        documentNumber: params.ninOrVnin,
        status:
          monoResponse.status == 'successful'
            ? DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL
            : DOCUMENT_VERIFICATION_STATUS.UNSUCCESSFUL,
        externalServiceResponse: monoResponse,
      });
    return createdDocumentVerification;
  }

  async verifyNinWithSeamfix(params: NinSeamfixVerificationDto) {
    const documentVerification =
      await this.documentsVerificatioRepository.getDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.NIN,
        documentNumber: params.nin,
        status: DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL,
      });
    if (documentVerification) {
      return documentVerification;
    }
    const seamfix = await this.seamfixLookupService.verifyNin(params.nin);
    const createdDocumentVerification =
      await this.documentsVerificatioRepository.saveDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.NIN,
        documentNumber: params.nin,
        status:
          seamfix.verificationStatus == 'VERIFIED'
            ? DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL
            : DOCUMENT_VERIFICATION_STATUS.UNSUCCESSFUL,
        externalServiceResponse: seamfix,
      });
    return createdDocumentVerification;
  }

  async verifyVNinWithSeamfix(params: VNinSeamfixVerificationDto) {
    const documentVerification =
      await this.documentsVerificatioRepository.getDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.VNIN,
        documentNumber: params.vnin,
        status: DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL,
      });
    if (documentVerification) {
      return documentVerification;
    }
    const seamfix = await this.seamfixLookupService.verifyVnin(params.vnin);
    const createdDocumentVerification =
      await this.documentsVerificatioRepository.saveDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.VNIN,
        documentNumber: params.vnin,
        status:
          seamfix.verificationStatus == 'VERIFIED'
            ? DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL
            : DOCUMENT_VERIFICATION_STATUS.UNSUCCESSFUL,
        externalServiceResponse: seamfix,
      });
    return createdDocumentVerification;
  }

  async verifyImageLivenessWithSeamfix(
    params: LivenessCheckSeamfixVerificationDto,
  ) {
    const documentVerification =
      await this.documentsVerificatioRepository.getDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.IMAGE_LIVENESS,
        documentNumber: params.base64Image.substring(0, 40),
        status: DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL,
      });
    if (documentVerification) {
      return documentVerification;
    }
    const seamfix = await this.seamfixLookupService.verifyImageLiveness(
      params.base64Image,
    );
    const createdDocumentVerification =
      await this.documentsVerificatioRepository.saveDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.IMAGE_LIVENESS,
        documentNumber: params.base64Image.substring(0, 40),
        status:
          seamfix.verificationStatus == 'VERIFIED'
            ? DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL
            : DOCUMENT_VERIFICATION_STATUS.UNSUCCESSFUL,
        externalServiceResponse: seamfix,
      });
    return createdDocumentVerification;
  }

  async verifyBvnWithSeamfix(params: BvnSeamfixVerificationDto) {
    const documentVerification =
      await this.documentsVerificatioRepository.getDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.BVN,
        documentNumber: params.bvn,
        status: DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL,
      });
    if (documentVerification) {
      return documentVerification;
    }
    const seamfix = await this.seamfixLookupService.verifyBvn(params.bvn);
    const createdDocumentVerification =
      await this.documentsVerificatioRepository.saveDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.BVN,
        documentNumber: params.bvn,
        status:
          seamfix.verificationStatus == 'VERIFIED'
            ? DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL
            : DOCUMENT_VERIFICATION_STATUS.UNSUCCESSFUL,
        externalServiceResponse: seamfix,
      });
    return createdDocumentVerification;
  }

  async verifyAccountNumber(params: AccountNumberVerificationDto) {
    const documentVerification =
      await this.documentsVerificatioRepository.getDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.ACCOUNT_NUMBER,
        documentNumber: params.accountNumber,
        status: DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL,
      });
    if (documentVerification) {
      return documentVerification;
    }
    const monoResponse = await this.monoLookupService.verifyAccountNumber({
      bank_code: params.bankCode,
      account_number: params.accountNumber,
    });
    const createdDocumentVerification =
      await this.documentsVerificatioRepository.saveDocumentVerification({
        customerReference: params.customerReference,
        documentType: DOCUMENT_VERIFICATION_TYPE.ACCOUNT_NUMBER,
        documentNumber: params.accountNumber,
        status:
          monoResponse.status == 'successful'
            ? DOCUMENT_VERIFICATION_STATUS.SUCCESSFUL
            : DOCUMENT_VERIFICATION_STATUS.UNSUCCESSFUL,
        externalServiceResponse: monoResponse,
      });
    return createdDocumentVerification;
  }
}
