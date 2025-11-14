import { Injectable, Scope, Logger } from '@nestjs/common';
import axios, { AxiosRequestConfig, AxiosResponse, AxiosStatic } from 'axios';
import { HttpHeaders } from '../types/types';
import * as crypto from 'crypto';

@Injectable({
  scope: Scope.TRANSIENT,
})
export class HttpClientService {
  readonly axios: AxiosStatic;
  private readonly logger = new Logger(HttpClientService.name);
  private defaultHeaders: HttpHeaders = {};

  constructor() {
    this.axios = <AxiosStatic>axios.create({
      transformResponse: [
        function transformResponse(data, headers): unknown {
          if (
            headers &&
            headers['content-type'] &&
            (headers['content-type'].includes('application/json') ||
              headers['content-type'].includes('text/json'))
          )
            return JSON.parse(data);

          return data;
        },
      ],
    });

    type AxiosInterceptorRequestUseCallbackArg = AxiosRequestConfig<unknown> & {
      metadata: Record<string, unknown> & { endDate: Date; startDate: Date };
    };

    this.axios.interceptors.request.use(function (value) {
      const config = <AxiosInterceptorRequestUseCallbackArg>value;

      config.metadata = { ...config.metadata, startDate: new Date() };

      return config;
    });
    this.axios.interceptors.response.use(
      (response) => {
        const config = <AxiosInterceptorRequestUseCallbackArg>response.config;

        config.metadata = { ...config.metadata, endDate: new Date() };

        const duration =
          config.metadata.endDate.getTime() -
          config.metadata.startDate.getTime();

        // Log some request infos (you can actually extract a lot more if you want: the content type, the content size, etc.)
        this.logger.verbose(
          `${config.method?.toUpperCase()} ${config.url} ${response.status}: "${
            response.statusText
          }" [${duration}ms]`,
        );

        return response;
      },
      (err) => {
        console.log(err);

        return Promise.reject(err); // prevents undefined
      },
    );
  }

  delete<TResponse>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse<TResponse>> {
    return this.axios.delete<undefined, AxiosResponse<TResponse>>(
      url,
      this.buildConfig(config),
    );
  }

  get<TResponse>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse<TResponse>> {
    return this.axios.get<undefined, AxiosResponse<TResponse>>(
      url,
      this.buildConfig(config),
    );
  }

  head<TResponse>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse<TResponse>> {
    return this.axios.head<undefined, AxiosResponse<TResponse>>(
      url,
      this.buildConfig(config),
    );
  }

  options<TResponse>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse<TResponse>> {
    return this.axios.options<undefined, AxiosResponse<TResponse>>(
      url,
      this.buildConfig(config),
    );
  }

  patch<TResponse, TRequestBody = unknown>(
    url: string,
    body?: TRequestBody,
    config?: AxiosRequestConfig<TRequestBody>,
  ): Promise<AxiosResponse<TResponse>> {
    return this.axios.patch<
      TRequestBody,
      AxiosResponse<TResponse>,
      TRequestBody
    >(url, body, this.buildConfig(config));
  }

  post<TResponse, TRequestBody = unknown>(
    url: string,
    body?: TRequestBody,
    config?: AxiosRequestConfig<TRequestBody>,
  ): Promise<AxiosResponse<TResponse>> {
    return this.axios.post<
      TRequestBody,
      AxiosResponse<TResponse>,
      TRequestBody
    >(url, body, this.buildConfig(config));
  }

  put<TResponse, TRequestBody = unknown>(
    url: string,
    body?: TRequestBody,
    config?: AxiosRequestConfig<TRequestBody>,
  ): Promise<AxiosResponse<TResponse>> {
    return this.axios.put<TRequestBody, AxiosResponse<TResponse>, TRequestBody>(
      url,
      body,
      this.buildConfig(config),
    );
  }

  setDefaults(params: { baseUrl?: string; headers?: HttpHeaders }): void {
    this.axios.defaults.baseURL = params.baseUrl;
    this.defaultHeaders = params.headers ?? {};
  }

  private buildConfig(config?: unknown): AxiosRequestConfig {
    const cfg: AxiosRequestConfig = { headers: this.defaultHeaders };

    return Object.assign(cfg, config ?? {});
  }
}

export async function schoolableTransactionCallback(params: {
  amount: number;
  accountNumber: string;
  payload: any;
  type: 'inflow' | 'outflow';
  reference: string;
  status: string;
  provider?: string;
}): Promise<void> {
  // call schoolable v2 here
  console.log('sending callback:', params);

  // const baseUrl = process.env.PAYED_PROVIDER_URL as string;
  const token = process.env.PAYED_PROVIDER_TOKEN as string;
  //  const accountId = process.env.PAYED_PROVIDER_ACCOUNT_ID as string;
  const schoolableV2Url =
    'https://zeqbthpjupsrvxexgfja.supabase.co/functions/v1/virtual-account/schoolable-v3/callback';
  const cafeoneUrl = process.env.CAFEONE_BASE_URL;

  const secret = process.env.PAYED_PROVIDER_TOKEN ?? '';
  const hash = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(params))
    .digest('hex');

  console.log('Callback Hash:', hash);

  try {
    const resp = await axios({
      method: 'post',
      url: `${schoolableV2Url}`,
      data: params,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'x-schoolable-hash': hash,
      },
    });

    console.log('callback Resp:', resp.data);

    // return resp.data;
  } catch (e) {
    console.log(e);
    // throw e;
  }

  // TODO: send callback to cafeone here
  try {
    console.log('CAFEONE-payload:', {
      transactionId: params.reference,
      status: params.status,
    });
    const resp = await axios({
      method: 'post',
      url: `${cafeoneUrl}/wallet-providers/core/transaction/update-status`,
      data: {
        transactionId: params.reference,
        status: params.status === 'success' ? 'successful' : 'failed',
      },
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'x-schoolable-hash': hash,
      },
    });

    console.log('CAFEONE-callback Resp:', resp.data);

    // return resp.data;
  } catch (e) {
    console.log(e);
    // throw e;
  }
}
