import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { WalletProviderLinksRepository } from 'src/core/database/repositories/wallet-provider-links.repo';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { WalletService } from '../../wallet.service';
import axios from 'axios';
import { TripleDes } from './tripple-des';
import { SBPNameEnquiryPayload } from './spay.types';

enum RequestMethods {
  POST = 'POST',
  GET = 'GET',
  PUT = 'PUT',
  PATCH = 'PATCH',
  DELETE = 'DELETE',
}

@Injectable()
export class SpayService {
  private readonly baseUrl: string;
  private sharedKey: string;
  private sharedVector: string;
  private appID: string;
  private trippleDesAlgo: TripleDes;

  constructor(
    @Inject(APP_REPOSITORIES.WALLET_PROVIDER_LINKS)
    private readonly walletProviderRepo: WalletProviderLinksRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(forwardRef(() => WalletService))
    private readonly walletService: WalletService,
  ) {
    this.baseUrl = process.env.SPAY_BASE_URL as string;
    this.appID = process.env.SPAY_APP_ID as string;
    this.sharedKey = process.env.SPAY_SHARED_KEY as string;
    this.sharedVector = process.env.SPAY_SHARED_VECTOR as string;
    this.trippleDesAlgo = new TripleDes(this.sharedKey, this.sharedVector);
  }

  async intrabankNameEnquiry(params: SBPNameEnquiryPayload): Promise<any> {
    const resp = await this.httpRequest<SBPNameEnquiryPayload, any>(
      '/api/Spay/SBPNameEnquiry',
      {
        data: params,
      },
    );

    return resp;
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
  ): Promise<K> {
    try {
      const resp = await axios({
        method,
        url: `${this.baseUrl}${url}`,
        data: this.trippleDesAlgo.encryptData(JSON.stringify(data)),
        headers: {
          // 'Content-Type': 'application/json',
          'Content-Type': 'text/plain',
          AppId: this.appID,
        },
        responseType: 'text',
      });

      console.log(resp.data);
      const decodedStr = this.trippleDesAlgo.decryptData(resp.data);
      const jsonResp = JSON.parse(decodedStr);

      return jsonResp as K;
    } catch (e) {
      console.log(e);
      throw e;
    }
  }
}
