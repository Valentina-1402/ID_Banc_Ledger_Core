import { Module } from '@nestjs/common';
import { PayrollService } from './payroll.service';
import { BeneficiaryService } from './beneficiary/beneficiary.service';
import { ItemAddonService } from './item-addon/item-addon.service';
import { SnapshotService } from './snapshot/snapshot.service';
import { OrganizationModule } from '../organization/organization.module';
import { NotificationModule } from '../notification/notification.module';
import { BullModule } from '@nestjs/bull';
import { redisService } from 'src/core/configs/redis.config';
import { WalletModule } from '../wallet/wallet.module';
import { PayrollController } from './payroll.controller';

@Module({
  imports: [
    OrganizationModule,
    NotificationModule,
    WalletModule,
    BullModule.registerQueue({
      name: 'payroll-queue',
      redis: redisService,
    }),
  ],
  providers: [
    PayrollService,
    BeneficiaryService,
    ItemAddonService,
    SnapshotService,
  ],
  controllers: [PayrollController],
  exports: [
    PayrollService,
    BeneficiaryService,
    ItemAddonService,
    SnapshotService,
  ],
})
export class PayrollModule {}
