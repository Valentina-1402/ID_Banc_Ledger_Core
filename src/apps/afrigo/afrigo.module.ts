import { Module } from '@nestjs/common';
import { AfrigoService } from './afrigo.service';
import { AfrigoController } from './afrigo.controller';
import { WalletModule } from 'src/domain/wallet/wallet.module';
import { DatabaseModule } from 'src/core/database/database.module';

@Module({
  providers: [AfrigoService],
  controllers: [AfrigoController],
  imports: [DatabaseModule, WalletModule],
})
export class AfrigoModule {}
