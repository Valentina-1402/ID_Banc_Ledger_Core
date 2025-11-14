import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import axios from 'axios';
import { DateStamp } from 'src/core/utils/date';
import { StringUtil } from 'src/core/utils/string-util';
import {
  VirtualAccountOpeningReq,
  VirtualAccountsRetrievalResponse,
} from './fcmb.types';

enum RequestMethods {
  POST = 'POST',
  GET = 'GET',
  PUT = 'PUT',
  PATCH = 'PATCH',
  DELETE = 'DELETE',
}

@Injectable()
export class FcmbService {
  private clientId: string;
  private uctTimestamp: string;
  private ocpApimSubscriptionKey: string;
  private password: string;
  private baseUrl: string;
  private authData: {
    xToken: string;
    uctTimestamp: string;
  };

  constructor() {
    this.baseUrl = process.env.FCMB_BASE_URL ?? '';
    this.clientId = process.env.FCMB_CLIENT_ID ?? '';
    this.ocpApimSubscriptionKey =
      process.env.FCMB_OCP_APM_SUBSCRIPTION_KEY ?? '';
    this.password = process.env.FCMB_PASSWORD ?? '';
  }

  async generateVirtualAccount(params: { accountName: string }): Promise<{
    virtualAccountNumber: string;
  }> {
    const resp = await this.httpRequest<
      VirtualAccountOpeningReq,
      VirtualAccountsRetrievalResponse
    >('/ClientVirtualAcct/virtualAccounts/v1/openVirtualAccount', {
      data: {
        requestId: StringUtil.generateAuthApiKey(15),
        collectionAccount: '1000003575',
        preferredName: params.accountName,
        clientId: this.clientId,
        external_Name_Validation_Required: false,
        productId: 0,
      },
    });

    console.log('Response:', resp);

    if (!resp.successResponse) {
      return resp.errorResponse;
    }

    return {
      virtualAccountNumber: '0000000000',
    };
  }
  private async httpRequest<T, K>(
    url: string,
    {
      method = RequestMethods.POST,
      data,
    }: {
      method?: RequestMethods;
      data?: T;
    },
  ): Promise<{
    successResponse?: K;
    errorResponse?: any;
    httpStatusCode: string;
  }> {
    try {
      this.getXTokenHeader();

      console.log({
        method,
        url: `${this.baseUrl}${url}`,
        data,
        headers: {
          'Content-Type': 'application/json',
          //   Authorization: `Basic ${this.token}`,
          UTCtimestamp: this.authData.uctTimestamp,
          'Ocp-Apim-Subscription-Key': this.ocpApimSubscriptionKey,
          'X-token': this.authData.xToken,
        },
      });

      const resp = await axios({
        method,
        url: `${this.baseUrl}${url}`,
        data,
        headers: {
          'Content-Type': 'application/json',
          //   Authorization: `Basic ${this.token}`,
          UTCtimestamp: this.authData.uctTimestamp,
          'Ocp-Apim-Subscription-Key': this.ocpApimSubscriptionKey,
          'X-token': this.authData.xToken,
          ClientId: this.clientId,
        },
      });

      // console.log(resp.data);

      //   return resp.data;
      return {
        successResponse: resp.data as K,
        httpStatusCode: resp.status.toString(),
      };
    } catch (e) {
      if (e.response && e.response.data) {
        return {
          errorResponse: e.response.data,
          httpStatusCode: e.response.status.toString(),
        };
      }
      throw e;
    }
  }

  private getXTokenHeader(): {
    xToken: string;
    uctTimestamp: string;
  } {
    const timeNow = new DateStamp(new Date().getTime());
    timeNow.addMinutes(-30);
    const authTime = this.uctTimestamp
      ? new Date(this.uctTimestamp).getTime()
      : 0;

    if (authTime !== 0 && authTime >= timeNow.value()[0] && this.authData) {
      return this.authData;
    }

    const utcDate = new Date().toISOString(); // UTC date in ISO format
    // const clientID = '250';
    // const password = 'Tt9=dEB$4FdruOjlg1j1^sNR';
    // Remove the milliseconds and timezone info to match the C# 'yyyy-MM-ddHHmmss' format
    const date = utcDate.replace(/-|:|\.\d{3}Z/g, '').slice(0, -2);
    this.uctTimestamp = date;
    const data = date + this.clientId + this.password;
    this.authData = {
      xToken: this.sha512(data),
      uctTimestamp: utcDate,
    };

    return {
      xToken: this.sha512(data),
      uctTimestamp: utcDate,
    };
  }

  private sha512(input: string): string {
    const hash = crypto.createHash('sha512');
    return hash.update(input).digest('hex');
  }
}
