import { Inject, MiddlewareConsumer, Module, forwardRef } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { WalletController } from './wallet.controller';
import { WalletService } from './wallet.service';
import { LedgerModule } from '../ledger/ledger.module';
import { redisService } from '../../core/configs/redis.config';
import { WalletTransactionService } from './wallet-transaction/wallet-transaction.service';
import { OrganizationModule } from '../organization/organization.module';
import { AuthMiddleware } from 'src/core/middlewares/auth.middleware';
import { AxiosError, AxiosRequestConfig, AxiosStatic } from 'axios';
import { READYCASH_API_CLIENT_DI_TOKEN } from 'src/core/constants';
import { HttpClientService } from 'src/core/http/http-client.service';
import { MigrationService } from './readycash/migration.service';
import { TransactionLimitModule } from '../transaction-limit/transaction-limit.module';
import { WalletActivityReportService } from './wallet-activity-report/wallet-activity-report.service';
import { UtilityModule } from '../utility/utility.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { PayedService } from './wallet-providers/payed/payed.service';
import { WalletProvidersModule } from './wallet-providers/wallet-providers.module';
import { GruppService } from './wallet-providers/grupp/grupp.service';
import { EmployeeAppModule } from 'src/apps/employee/employee.module';
import { WalletOverdraftService } from './wallet-overdraft/wallet-overdraft.service';
import { SterlingService } from './wallet-providers/sterling/sterling.service';
import { WalletOverdraftProfileService } from './wallet-overdraft/wallet-overdraft-profile';
import { PalmpayService } from './wallet-providers/palmpay/palmpay.service';
import { PosTerminalModule } from '../pos-terminal/pos-terminal.module';
import { TransactionSessionService } from './transaction-session.service';
import { WalletKycModule } from './wallet-kyc/wallet-kyc.module';
import { WalletProfileService } from './wallet-profile.service';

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
    BullModule.registerQueue({
      name: 'ledger-report',
      redis: redisService,
    }),
    BullModule.registerQueue({
      name: 'payed-queue',
      redis: redisService,
    }),
    LedgerModule,
    OrganizationModule,
    TransactionLimitModule,
    UtilityModule,
    EventEmitterModule.forRoot(),
    forwardRef(() => WalletProvidersModule),
    forwardRef(() => EmployeeAppModule),
    forwardRef(() => PosTerminalModule),
    WalletKycModule,
  ],
  controllers: [WalletController],
  providers: [
    WalletService,
    WalletTransactionService,
    WalletActivityReportService,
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
    MigrationService,
    PayedService,
    GruppService,
    SterlingService,
    PalmpayService,
    WalletOverdraftService,
    WalletOverdraftProfileService,
    TransactionSessionService,
    WalletProfileService,
  ],
  exports: [
    WalletService,
    WalletTransactionService,
    MigrationService,
    WalletActivityReportService,
    PayedService,
    GruppService,
    SterlingService,
    PalmpayService,
    WalletOverdraftService,
    WalletOverdraftProfileService,
    TransactionSessionService,
    WalletProfileService,
  ],
})
export class WalletModule {
  constructor(
    @Inject(READYCASH_API_CLIENT_DI_TOKEN)
    private readonly readycashApiClient: HttpClientService,
  ) {}
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('wallet');
  }

  async onModuleInit(): Promise<void> {
    if (process.env.READYCASH_USERNAME && process.env.READYCASH_PASSWORD) {
      try {
        readycashBearerToken = await authenticate(
          this.readycashApiClient.axios,
        );
        console.log('Readycash token:', readycashBearerToken);
      } catch (e) {
        console.error(e);
      }
    }
  }
}
