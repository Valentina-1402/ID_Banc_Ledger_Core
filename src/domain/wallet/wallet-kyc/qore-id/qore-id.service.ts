/* eslint-disable @typescript-eslint/no-explicit-any */
import { Injectable, Logger } from "@nestjs/common";
import axios from "axios";
import { VerifyAddressDto, VerifyBusinessAddressDto, VerifyBvnDto, VerifyLicenseDto, VerifyNinDto, VerifyPassportDto, VerifyVNinDto, VerifyVoterCardDto } from "./dto";
import { NocoDB } from "src/core/utils/nocodb";
import * as crypto from 'crypto';
import { AppInputException } from "src/core/exceptions";

export enum QoreIdVerificationTypes {
  VNIN = 'virtual national identity number',
  NIN = 'national identity number',
  BVN = 'bank verification number',
  DRIVERLICENSE = 'driver license',
  ADDRESS = 'address',
  PASSPORT = 'passport',
  VOTERCARD = 'voter card',
}

export enum QoreIdVerificationStatus {
  VERIFIED = 'verified',
  FAILED = 'failed',
  INPROGRESS = 'in_progress',
}

@Injectable()
export class QoreIdService {
  private qoreidToken: string = '';
  private DEFAULT_STATUS = QoreIdVerificationStatus.FAILED;
  private logger = new Logger(QoreIdService.name);

  async verifyBvn(params: VerifyBvnDto) {
    const token = await this.getQoreIdToken();
    const request = await axios.post(
      `https://api.qoreid.com/v1/ng/identities/bvn-basic/${params.idNumber}`,
      {
        firstname: params.firstName,
        lastname: params.lastName,
      },
      {
        headers: {
          authorization: `Bearer ${token}`,
          accept: 'application/json',
          'content-type': 'application/json',
        },
      },
    );
    const summary = request.data.summary ?? {};
    if (request.data.status) {
      const { status } = request.data.status;
      if (status == 'verified') {
        const nocodb = new NocoDB();
        nocodb.postQoreIdKycVerification(QoreIdVerificationTypes.BVN, {
          firstName: params.firstName,
          lastName: params.lastName,
          bvn: params.idNumber,
          summary,
          status,
          customerReference: params.customerReference,
        }).then(() => {
          this.logger.log('QoreId BVN verification successful');
        });
        return { status, summary };
      }
    }

    return { status: this.DEFAULT_STATUS, summary };
  }

  async verifyVirtualNin(params: VerifyVNinDto) {
    const token = await this.getQoreIdToken();
    const request = await axios.post(
      `https://api.qoreid.com/v1/ng/identities/virtual-nin/${params.vNIN}`,
      {
        firstname: params.firstName,
        lastname: params.lastName,
      },
      {
        headers: {
          authorization: `Bearer ${token}`,
          accept: 'application/json',
          'content-type': 'application/json',
        },
      },
    );
    const summary = request.data.summary ?? {};
    if (request.data.status) {
      const { status } = request.data.status;
      if (status == 'verified') {
        const nocodb = new NocoDB();
        nocodb.postQoreIdKycVerification(QoreIdVerificationTypes.VNIN, {
          firstName: params.firstName,
          lastName: params.lastName,
          vNIN: params.vNIN,
          summary,
          status,
          customerReference: params.customerReference,
        }).then(() => {
          this.logger.log('QoreId Virtual NIN verification successful');
        });
        return { status, summary };
      }
    }

    return { status: this.DEFAULT_STATUS, summary };
  }

  async verifyNin(params: VerifyNinDto) {
    const token = await this.getQoreIdToken();
    const request = await axios.post(
      `https://api.qoreid.com/v1/ng/identities/nin/${params.idNumber}`,
      {
        firstname: params.firstName,
        lastname: params.lastName,
      },
      {
        headers: {
          authorization: `Bearer ${token}`,
          accept: 'application/json',
          'content-type': 'application/json',
        },
      },
    );
    const summary = request.data.summary ?? {};
    if (request.data.status) {
      const { status } = request.data.status;
      if (status == 'verified') {
        const nocodb = new NocoDB();
        nocodb.postQoreIdKycVerification(QoreIdVerificationTypes.NIN, {
          firstName: params.firstName,
          lastName: params.lastName,
          idNumber: params.idNumber,
          summary,
          status,
          customerReference: params.customerReference,
        }).then(() => {
          this.logger.log('QoreId NIN verification successful');
        });
        return { status, summary };
      }
    }

    return { status: this.DEFAULT_STATUS, summary };
  }

  async verifyDriversLicense(params: VerifyLicenseDto) {
    const token = await this.getQoreIdToken();
    const request = await axios.post(
      `https://api.qoreid.com/v1/ng/identities/driver-license/${params.idNumber}`,
      {
        firstname: params.firstName,
        lastname: params.lastName,
      },
      {
        headers: {
          authorization: `Bearer ${token}`,
          accept: 'application/json',
          'content-type': 'application/json',
        },
      },
    );
    const summary = request.data.summary ?? {};
    if (request.data.status) {
      const { status } = request.data.status;
      if (status == 'verified') {
        const nocodb = new NocoDB();
        nocodb.postQoreIdKycVerification(QoreIdVerificationTypes.DRIVERLICENSE, {
          firstName: params.firstName,
          lastName: params.lastName,
          driverLicense: params.idNumber,
          summary,
          status,
          customerReference: params.customerReference,
        }).then(() => {
          this.logger.log('QoreId driver license verification successful');
        });
        return { status, summary };
      }
    }

    return { status: this.DEFAULT_STATUS, summary };
  }

  async verifyVotersCard(params: VerifyVoterCardDto) {
    const token = await this.getQoreIdToken();
    const request = await axios.post(
      `https://api.qoreid.com/v1/ng/identities/vin/${params.idNumber}`,
      {
        firstname: params.firstName,
        lastname: params.lastName,
        dob: params.dateOfBirth,
      },
      {
        headers: {
          authorization: `Bearer ${token}`,
          accept: 'application/json',
          'content-type': 'application/json',
        },
      },
    );
    const summary = request.data.summary ?? {};
    if (request.data.status) {
      const { status } = request.data.status;
      if (status == 'verified') {
        const nocodb = new NocoDB();
        nocodb.postQoreIdKycVerification(QoreIdVerificationTypes.VOTERCARD, {
          firstName: params.firstName,
          lastName: params.lastName,
          dateOfBirth: params.dateOfBirth,
          voterCard: params.idNumber,
          summary,
          status,
          customerReference: params.customerReference,
        }).then(() => {
          this.logger.log('QoreId voter card verification successful');
        });
        return { status, summary };
      }
    }

    return { status: this.DEFAULT_STATUS, summary };
  }

  async verifyPassport(params: VerifyPassportDto) {
    const token = await this.getQoreIdToken();
    const request = await axios.post(
      `https://api.qoreid.com/v1/ng/identities/passport/${params.passportNumber}`,
      {
        firstname: params.firstName,
        lastname: params.lastName,
      },
      {
        headers: {
          authorization: `Bearer ${token}`,
          accept: 'application/json',
          'content-type': 'application/json',
        },
      },
    );
    const summary = request.data.summary ?? {};
    if (request.data.status) {
      const { status } = request.data.status;
      if (status == 'verified') {
        const nocodb = new NocoDB();
        nocodb.postQoreIdKycVerification(QoreIdVerificationTypes.PASSPORT, {
          firstName: params.firstName,
          lastName: params.lastName,
          passportNumber: params.passportNumber,
          summary,
          status,
          customerReference: params.customerReference,
        }).then(() => {
          this.logger.log('QoreId passport verification successful');
        });
        return { status, summary };
      }
    }

    return { status: this.DEFAULT_STATUS, summary };
  }

  async verifyAddress(params: VerifyAddressDto) {
    const token = await this.getQoreIdToken();
    const request = await axios.post(
      `https://api.qoreid.com/v1/addresses`,
      {
        customerReference: params.customerReference,
        street: params.street,
        lgaName: params.lgaName,
        stateName: params.stateName,
        city: params.city,
        applicant: {
          firstname: params.firstName,
          lastname: params.lastName,
          phone: params.phone,
        }
      },
      {
        headers: {
          authorization: `Bearer ${token}`,
          accept: 'application/json',
          'content-type': 'application/json',
        },
      },
    );
    const summary = request.data.summary ?? {};
    if (request.data.status) {
      const { status } = request.data.status;
      if (!request.data.duplicateRequest) {
        const nocodb = new NocoDB();
          nocodb.postQoreIdKycVerification(QoreIdVerificationTypes.ADDRESS, {
            firstName: params.firstName,
            lastName: params.lastName,
            phone: params.phone,
            street: params.street,
            lgaName: params.lgaName,
            stateName: params.stateName,
            city: params.city,
            customerReference: params.customerReference,
            summary,
            status,
            verificationId: request.data.id,
          }).then(() => {
            this.logger.log('QoreId address verification initiated');
          });
      }
      return { status: status.toLowerCase(), summary, duplicateRequest: request.data.duplicateRequest };
    }

    return { status: this.DEFAULT_STATUS, summary };
  }

  async verifyBusinessAddress(params: VerifyBusinessAddressDto) {
    const token = await this.getQoreIdToken();
    const request = await axios.post(
      `https://api.qoreid.com/v1/addresses/business`,
      {
        customerReference: params.customerReference,
        street: params.street,
        lgaName: params.lgaName,
        stateName: params.stateName,
        city: params.city,
        applicant: {
          firstname: params.firstName,
          lastname: params.lastName,
          phone: params.phone,
        },
        canContactPoc: params.canContactPoc,
        rcNumber: params.rcNumber,
        businessType: params.businessType,
        businessName: params.businessName,
      },
      {
        headers: {
          authorization: `Bearer ${token}`,
          accept: 'application/json',
          'content-type': 'application/json',
        },
      },
    );
    const summary = request.data.summary ?? {};
    if (request.data.status) {
      const { status } = request.data.status;
      if (!request.data.duplicateRequest) {
        const nocodb = new NocoDB();
          nocodb.postQoreIdKycVerification(QoreIdVerificationTypes.ADDRESS, {
            firstName: params.firstName,
            lastName: params.lastName,
            phone: params.phone,
            street: params.street,
            lgaName: params.lgaName,
            stateName: params.stateName,
            city: params.city,
            customerReference: params.customerReference,
            summary,
            status,
            verificationId: request.data.id,
            businessName: params.businessName,
            businessType: params.businessType,
            rcNumber: params.rcNumber,
          }).then(() => {
            this.logger.log('QoreId address verification initiated');
          });
      }
      return { status: status.toLowerCase(), summary, duplicateRequest: request.data.duplicateRequest };
    }

    return { status: this.DEFAULT_STATUS, summary, id: request.data.id ?? '' };
  }

  async checkAddressStatus(customerReference: string) {
    const nocodb = new NocoDB();
    const customer = await nocodb.findKycCustomerAddressByReference(customerReference);
    if (!customer) throw new AppInputException('Customer not found');
    const { list } = customer;
    if (list.length == 0) throw new AppInputException('No address verification logged for customer');
    const response: any = list[0];
    return {
      status: response.Status,
      summary: response.Summary,
    };
  }

  async manuallyVerifyAddressStatus(params: {
    customerReference: string;
    verificationId: string;
  }) {
    const nocodb = new NocoDB();
    const customer = await nocodb.findKycCustomerAddressByReference(params.customerReference);
    if (!customer) throw new AppInputException('Customer not found');
    const { list } = customer;
    if (list.length == 0) throw new AppInputException('No address verification logged for customer');
    const response: any = list[0];
    const data = {
      status: response.Status,
      summary: response.Summary,
    };
    if (response.Status.toUpperCase() === QoreIdVerificationStatus.VERIFIED.toUpperCase()) return data;
    const token = await this.getQoreIdToken();
    const request = await axios.get(
      `https://api.qoreid.com/v1/addresses/${params.verificationId}`,
      {
        headers: {
          authorization: `Bearer ${token}`,
          accept: 'application/json',
          'content-type': 'application/json',
        },
      },
    );
    const summary = request.data.summary ?? data.summary;
    if (request.data.status) {
      const { status } = request.data.status;
      data.status = status;
      data.summary = summary;
      if (status.toUpperCase() === QoreIdVerificationStatus.VERIFIED.toUpperCase()) {
        await nocodb.updateKycCustomerAddressByReference(params.customerReference, {
          "Id": response.Id,
          "Status": status,
          "Summary": {
              ...response.Summary,
              "Address Verification": {
                "Address": request.data.address,
            },
          }
        });
      }
    }

    return data;
  }

  async webhook(signature: any, payload: any) {
    const WEBHOOK_SECRET = 'G0gMcGxVsNqI3fNFOAyiHdnp6TJiXDqm';
    const validateWebhookPayload = (signature: any, payloadBody: any) => {
      let hash: any = crypto.createHmac('sha512', WEBHOOK_SECRET ?? '');
      hash = hash.update(JSON.stringify(payloadBody)).digest('hex');
      return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(signature));
    };

    const isValidPayload = validateWebhookPayload(signature, payload);

    if (isValidPayload) {
      const body = payload.body;
      if (body.event == 'address') {
        const data = body.data;
        const { status } = data.status;
        const nocodb = new NocoDB();
        const customer = await nocodb.findKycCustomerAddressByReference(data.customerReference);
        if (!customer) return ;
        const { list } = customer;
        if (list.length == 0) return ;
        const response: any = list[0];
        await nocodb.updateKycCustomerAddressByReference(data.customerReference, {
          "Id": response.Id,
          "Status": status,
          "Summary": {
            ...response.Summary,
            "Address Verification": {
              "Address": data.address,
          },
        }
        });
      }
    }
  }

  private async getQoreIdToken(): Promise<string> {
    if (this.qoreidToken != '') return this.qoreidToken;
    const request = await axios.post(
      'https://api.qoreid.com/token',
      {
        clientId: process.env.QOREID_CLIENT_ID,
        secret: process.env.QOREID_SECRET_KEY,
      },
      {
        headers: {
          accept: 'text/plain',
          'content-type': 'application/json',
        },
      },
    );
    if (request.status == 201) this.qoreidToken = request.data.accessToken;
    return this.qoreidToken;
  }
}