import { Module } from '@nestjs/common';
import { UserModule } from '../../domain/user/user.module';
import { LedgerController } from './ledger.controller';
import { ledgerProviders } from './ledger.provider';

@Module({
  imports: [UserModule],
  providers: [...ledgerProviders],
  exports: [...ledgerProviders],
  controllers: [LedgerController],
})
export class LedgerModule {}
