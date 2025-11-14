import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import axios from 'axios';
import * as dotenv from 'dotenv';

dotenv.config({});

@Injectable()
export class SeamfixLookupService {
  async verifyNin(nin: string) {
    try {
      const { data } = await axios.post(
        'https://api.verified.africa/sfx-verify/v3/id-service/',
        {
          searchParameter: nin,
          verificationType: 'NIN-VERIFY',
          countryCode: 'NG',
        },
        {
          headers: {
            accept: 'application/json',
            apiKey: process.env.SEAMFIX_NIN_API_KEY as string,
            'content-type': 'application/json',
            userid: process.env.SEAMFIX_USER_ID as string,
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

  async verifyBvn(bvn: string) {
    try {
      const { data } = await axios.post(
        'https://api.verified.africa/sfx-verify/v3/id-service/',
        {
          searchParameter: bvn,
          verificationType: 'BVN-FULL-DETAILS',
        },
        {
          headers: {
            accept: 'application/json',
            apiKey: process.env.SEAMFIX_BVN_API_KEY as string,
            'content-type': 'application/json',
            userid: process.env.SEAMFIX_USER_ID as string,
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

  async verifyVnin(vnin: string) {
    try {
      const { data } = await axios.post(
        'https://api.verified.africa/sfx-verify/v3/id-service/',
        {
          searchParameter: vnin,
          verificationType: 'V-NIN',
          countryCode: 'NG',
        },
        {
          headers: {
            accept: 'application/json',
            apiKey: process.env.SEAMFIX_VNIN_API_KEY as string,
            'content-type': 'application/json',
            userid: process.env.SEAMFIX_USER_ID as string,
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

  async verifyImageLiveness(base64Image: string) {
    try {
      const { data } = await axios.post(
        'https://api.verified.africa/sfx-verify/v3/id-service/',
        {
          selfie: base64Image,
          verificationType: 'ACTIVE-LIVELINESS-VERIFICATION',
        },
        {
          headers: {
            accept: 'application/json',
            apiKey: process.env.SEAMFIX_ACTIVE_LIVENESS_CHECK_API_KEY as string,
            'content-type': 'application/json',
            userid: process.env.SEAMFIX_USER_ID as string,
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
