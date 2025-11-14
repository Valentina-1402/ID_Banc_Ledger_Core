import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import axios from 'axios';
import * as dotenv from 'dotenv';

dotenv.config({});

export enum FETCH_360VIEW_MODE {
  PHONE = 'PHONE',
  BVN = 'BVN',
}

@Injectable()
export class MonoLookupService {
  async initiateBvnVerification(bvn: string) {
    try {
      const { data } = await axios.post(
        'https://api.withmono.com/v2/lookup/bvn/initiate',
        {
          bvn,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'mono-sec-key': process.env.MONO_SECRETE_KEY as string,
          },
        },
      );
      return data;
    } catch (error) {
      if (error.response) {
        throw new BadRequestException(error.response.data);
      } else if (error.request) {
        throw new InternalServerErrorException(
          'No response from external service',
        );
      } else {
        throw new InternalServerErrorException(error.message);
      }
    }
  }

  async sendBvnVerificationCode(params: {
    method: string;
    xSessionId?: string;
    phone_number?: string | undefined;
  }) {
    try {
      const sessionId = params.xSessionId as string;
      const dataToSend = params;
      delete dataToSend.xSessionId;
      console.log(dataToSend);
      const { data } = await axios.post(
        'https://api.withmono.com/v2/lookup/bvn/verify',
        {
          ...dataToSend,
        },
        {
          headers: {
            'content-type': 'application/json',
            accept: 'application/json',
            'mono-sec-key': process.env.MONO_SECRETE_KEY as string,
            'x-session-id': sessionId,
          },
        },
      );
      return data;
    } catch (error) {
      if (error.response) {
        throw new BadRequestException(error.response.data);
      } else if (error.request) {
        throw new InternalServerErrorException(
          'No response from external service',
        );
      } else {
        throw new InternalServerErrorException(error.message);
      }
    }
  }

  async verifyBvn(params: { xSessionId: string; otp: string }) {
    try {
      const { data } = await axios.post(
        'https://api.withmono.com/v2/lookup/bvn/details',
        {
          otp: params.otp,
        },
        {
          headers: {
            'content-type': 'application/json',
            accept: 'application/json',
            'mono-sec-key': process.env.MONO_SECRETE_KEY as string,
            'x-session-id': params.xSessionId,
          },
        },
      );
      return data;
    } catch (error) {
      if (error.response) {
        throw new BadRequestException(error.response.data);
      } else if (error.request) {
        throw new InternalServerErrorException(
          'No response from external service',
        );
      } else {
        throw new InternalServerErrorException(error.message);
      }
    }
  }

  async verifyCac(rn_number: string) {
    try {
      const { data } = await axios.get(
        `https://api.withmono.com/v1/cac/lookup?name=${rn_number}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'mono-sec-key': process.env.MONO_SECRETE_KEY as string,
          },
        },
      );
      return data;
    } catch (error) {
      if (error.response) {
        throw new BadRequestException(error.response.data);
      } else if (error.request) {
        throw new InternalServerErrorException(
          'No response from external service',
        );
      } else {
        throw new InternalServerErrorException(error.message);
      }
    }
  }

  async getCompanyShareholdersDetail(company_id: string) {
    try {
      const { data } = await axios.get(
        `https://api.withmono.com/v1/cac/company/${company_id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'mono-sec-key': process.env.MONO_SECRETE_KEY as string,
          },
        },
      );
      return data;
    } catch (error) {
      if (error.response) {
        throw new BadRequestException(error.response.data);
      } else if (error.request) {
        throw new InternalServerErrorException(
          'No response from external service',
        );
      } else {
        throw new InternalServerErrorException(error.message);
      }
    }
  }

  async getUserAccounts360View(params: {
    mode: FETCH_360VIEW_MODE;
    number: string;
  }) {
    try {
      const { data } = await axios.post(
        'https://api.withmono.com/v1/lookup/360view',
        {
          ...params,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'mono-sec-key': process.env.MONO_SECRETE_KEY as string,
          },
        },
      );
      return data;
    } catch (error) {
      if (error.response) {
        throw new BadRequestException(error.response.data);
      } else if (error.request) {
        throw new InternalServerErrorException(
          'No response from external service',
        );
      } else {
        throw new InternalServerErrorException(error.message);
      }
    }
  }

  async verifyHouseAddress(params: { meter_number: string; address: string }) {
    try {
      const { data } = await axios.post(
        'https://api.withmono.com/v3/lookup/address',
        {
          ...params,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'mono-sec-key': process.env.MONO_SECRETE_KEY as string,
          },
        },
      );
      return data;
    } catch (error) {
      if (error.response) {
        throw new BadRequestException(error.response.data);
      } else if (error.request) {
        throw new InternalServerErrorException(
          'No response from external service',
        );
      } else {
        throw new InternalServerErrorException(error.message);
      }
    }
  }

  async verifyInternationalPassport(params: {
    passport_number: string;
    last_name: string;
  }) {
    try {
      const { data } = await axios.post(
        'https://api.withmono.com/v3/lookup/passport',
        {
          ...params,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'mono-sec-key': process.env.MONO_SECRETE_KEY as string,
          },
        },
      );
      return data;
    } catch (error) {
      if (error.response) {
        throw new BadRequestException(error.response.data);
      } else if (error.request) {
        throw new InternalServerErrorException(
          'No response from external service',
        );
      } else {
        throw new InternalServerErrorException(error.message);
      }
    }
  }

  async verifyTaxIdentificationNumber(params: { tin_number: string }) {
    try {
      const { data } = await axios.post(
        'https://api.withmono.com/v3/lookup/tin',
        {
          number: params.tin_number,
          channel: 'tin',
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'mono-sec-key': process.env.MONO_SECRETE_KEY as string,
          },
        },
      );
      return data;
    } catch (error) {
      if (error.response) {
        throw new BadRequestException(error.response.data);
      } else if (error.request) {
        throw new InternalServerErrorException(
          'No response from external service',
        );
      } else {
        throw new InternalServerErrorException(error.message);
      }
    }
  }

  async verifyDriverLicense(params: {
    license_number: string; //"AAD23208212298",
    date_of_birth: string; //"1999-12-21",
    first_name: string; //"Samuel",
    last_name: string; //"Olamide"
  }) {
    try {
      const { data } = await axios.post(
        'https://api.withmono.com/v3/lookup/driver_license',
        {
          ...params,
        },
        {
          headers: {
            'content-type': 'application/json',
            accept: 'application/json',
            'mono-sec-key': process.env.MONO_SECRETE_KEY as string,
          },
        },
      );
      return data;
    } catch (error) {
      if (error.response) {
        throw new BadRequestException(error.response.data);
      } else if (error.request) {
        throw new InternalServerErrorException(
          'No response from external service',
        );
      } else {
        throw new InternalServerErrorException(error.message);
      }
    }
  }

  async verifyNinOrVnin(ninOrVnin: string) {
    try {
      const { data } = await axios.post(
        'https://api.withmono.com/v3/lookup/nin',
        {
          nin: ninOrVnin,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'mono-sec-key': process.env.MONO_SECRETE_KEY as string,
          },
        },
      );
      return data;
    } catch (error) {
      if (error.response) {
        throw new BadRequestException(error.response.data);
      } else if (error.request) {
        throw new InternalServerErrorException(
          'No response from external service',
        );
      } else {
        throw new InternalServerErrorException(error.message);
      }
    }
  }

  async verifyAccountNumber(params: {
    bank_code: string;
    account_number: string;
  }) {
    try {
      const { data } = await axios.post(
        'https://api.withmono.com/v1/lookup/accountnumber',
        {
          bank_code: params.bank_code,
          account_number: params.account_number,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'mono-sec-key': process.env.MONO_SECRETE_KEY as string,
          },
        },
      );
      return data;
    } catch (error) {
      if (error.response) {
        throw new BadRequestException(error.response.data);
      } else if (error.request) {
        throw new InternalServerErrorException(
          'No response from external service',
        );
      } else {
        throw new InternalServerErrorException(error.message);
      }
    }
  }
}
