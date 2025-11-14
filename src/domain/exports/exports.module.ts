import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/core/database/database.module';
import { LittleExportService } from './services/little-export.service';
import { DataExportController } from './exports.controller';
import { WalletModule } from '../wallet/wallet.module';

@Module({
  imports: [DatabaseModule, WalletModule],
  providers: [LittleExportService],
  controllers: [DataExportController],
})
export class DataExportsModule {}
