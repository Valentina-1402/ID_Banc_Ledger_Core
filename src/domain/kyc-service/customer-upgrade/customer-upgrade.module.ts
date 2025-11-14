import { Module } from '@nestjs/common';
import { CustomerUpgradeService } from './customer-upgrade.service';
import { CustomerUpgradeController } from './customer-upgrade.controller';
import { CustomerUpgradeRepo } from './customer-upgrade.repository';

@Module({
  imports: [],
  controllers: [CustomerUpgradeController],
  providers: [CustomerUpgradeService, CustomerUpgradeRepo],
})
export class CustomerUpgradeModule {}
