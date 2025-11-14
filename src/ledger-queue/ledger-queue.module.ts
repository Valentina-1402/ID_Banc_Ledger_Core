import { Module } from '@nestjs/common';
import * as dotenv from 'dotenv';
import { TransactionQueueService } from './transaction-queue.service';
import { LedgerQueueController } from './ledger-queue.controller';

dotenv.config();

@Module({
  imports: [],
  controllers: [LedgerQueueController],
  providers: [TransactionQueueService],
})
export class LedgerQueueModule {}
