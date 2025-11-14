import { Module } from '@nestjs/common';
import { StatementController } from './statement.controller';
import { DatabaseModule } from 'src/core/database/database.module';
import { WalletModule } from '../wallet/wallet.module';
import { StatementProviders } from './statement-providers';

@Module({
  imports: [DatabaseModule, WalletModule],
  controllers: [StatementController],
  providers: [...StatementProviders],
  exports: [...StatementProviders],
})
export class StatementModule {}
