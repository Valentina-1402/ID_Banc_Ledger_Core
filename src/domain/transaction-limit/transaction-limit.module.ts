import { Module } from '@nestjs/common';
import { TransactionLimitService } from './transaction-limit.service';
import { TransactionLimitController } from './transaction-limit.controller';

@Module({
  providers: [TransactionLimitService],
  controllers: [TransactionLimitController],
  exports: [TransactionLimitService],
})
export class TransactionLimitModule {}
