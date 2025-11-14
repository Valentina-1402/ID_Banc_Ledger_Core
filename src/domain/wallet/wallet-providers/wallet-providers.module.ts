import { Module, forwardRef } from '@nestjs/common';
import { PayedService } from './payed/payed.service';
import { WalletProvidersController } from './wallet-providers.controller';
import { WalletModule } from '../wallet.module';
import { BullModule } from '@nestjs/bull';
import { redisService } from '../../../core/configs/redis.config';
import { TransactionLimitModule } from 'src/domain/transaction-limit/transaction-limit.module';
import { WalletImplementationsController } from './readycash.controller';
import { ReadycashInternalService } from '../readycash/readycash-mirror.service';
import { UserModule } from 'src/domain/user/user.module';
import { ReadycashService } from '../readycash/readycash.service';
import { READYCASH_API_CLIENT_DI_TOKEN } from 'src/core/constants';
import { HttpClientService } from 'src/core/http/http-client.service';
import { AxiosError, AxiosRequestConfig, AxiosStatic } from 'axios';
import { GruppService } from './grupp/grupp.service';
import { ConePayedService } from './payed/cone-payed.service';
import { SterlingService } from './sterling/sterling.service';
import { SpayService } from './sterling/spay.service';
import { OneSandBoxService } from './sterling/onesanbox.service';
import { FcmbService } from './fcmb/fcmb.service';
import { PalmpayService } from './palmpay/palmpay.service';
import { PosTerminalModule } from 'src/domain/pos-terminal/pos-terminal.module';

let readycashBearerToken: undefined | string;

const authenticate = async (axiosStatic: AxiosStatic): Promise<string> => {
  const formData = new URLSearchParams();

  formData.append('password', process.env.READYCASH_PASSWORD ?? '');
  formData.append('sessionLength', '1440');
  formData.append('userName', process.env.READYCASH_USERNAME ?? '');

  const res = await axiosStatic.post('rc/rest/agent/login', formData, {
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
    },
  });

  return res.headers.authorization?.split(' ')[1] ?? '';
};

@Module({
  imports: [
    forwardRef(() => WalletModule),
    UserModule,
    TransactionLimitModule,
    BullModule.registerQueue({
      name: 'payed-queue',
      redis: redisService,
    }),
    BullModule.registerQueue({
      name: 'sterling-queue',
      redis: redisService,
    }),
    BullModule.registerQueue({
      name: 'palmpay-queue',
      redis: redisService,
    }),
    forwardRef(() => PosTerminalModule),
  ],
  providers: [
    PayedService,
    ReadycashInternalService,
    ReadycashService,
    GruppService,
    ConePayedService,
    {
      provide: READYCASH_API_CLIENT_DI_TOKEN,
      useFactory: (): HttpClientService => {
        const client = new HttpClientService();

        client.setDefaults({
          baseUrl:
            process.env.READYCASH_API_BASE_URL || 'http://62.173.32.30:8080',
          headers: {},
        });

        client.axios.interceptors.request.use((config) => {
          config.headers = config.headers ?? {};
          if (config.url !== 'rc/rest/agent/login') {
            config.headers.Authorization = `Bearer ${readycashBearerToken}`;
          }

          return config;
        });

        client.axios.interceptors.response.use(
          (res) => res,
          (error: AxiosError) => {
            const originalRequest = <AxiosRequestConfig & { _retry: boolean }>(
              error.config
            );

            if (error.response?.status === 403) {
              if (!originalRequest._retry) {
                originalRequest._retry = true;

                return authenticate(client.axios).then((token) => {
                  readycashBearerToken = token;

                  return client.axios(originalRequest);
                });
              }

              return;
            }

            console.error(error.message, error.response?.data);

            return error;
          },
        );

        return client;
      },
    },
    SterlingService,
    SpayService,
    OneSandBoxService,
    FcmbService,
    PalmpayService,
  ],
  controllers: [WalletProvidersController, WalletImplementationsController],
  exports: [PayedService, GruppService, ConePayedService, OneSandBoxService],
})
export class WalletProvidersModule {}
