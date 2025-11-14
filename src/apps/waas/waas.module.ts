import { MiddlewareConsumer, Module } from '@nestjs/common';
import { WaasService } from './waas.service';
import { WaasController } from './waas.controller';
import { WaaSAppAuthMiddleware } from 'src/core/middlewares/apps/waas.middleware';
import { WalletModule } from 'src/domain/wallet/wallet.module';
import { WalletProvidersModule } from 'src/domain/wallet/wallet-providers/wallet-providers.module';
import { OrganizationModule } from 'src/domain/organization/organization.module';
import { UserModule } from 'src/domain/user/user.module';
import { LedgerModule } from 'src/domain/ledger/ledger.module';
import { WalletKycModule } from 'src/domain/wallet/wallet-kyc/wallet-kyc.module';

@Module({
  imports: [
    WalletModule,
    WalletProvidersModule,
    OrganizationModule,
    UserModule,
    LedgerModule,
    WalletKycModule
  ],
  providers: [WaasService],
  controllers: [WaasController],
})
export class WaasModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(WaaSAppAuthMiddleware).forRoutes('app/waas');
  }
}
