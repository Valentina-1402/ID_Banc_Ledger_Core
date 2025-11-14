import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { TransactionQueueService } from './transaction-queue.service';
import { DependencyQueueItem, TransactionInput } from './queue.types';

@Controller()
export class LedgerQueueController {
  constructor(private readonly txQService: TransactionQueueService) {}

  @Get()
  getQueue(): string {
    return 'Hello queue';
  }

  @Post('/enqueue')
  enQueue(@Body() body: TransactionInput): {
    lockIndex: string;
    immediate: boolean;
  } {
    return this.txQService.enqueue(body);
  }

  @Post('/dequeue')
  dequeue(
    @Body() body: { lockIndex: string },
  ): DependencyQueueItem | undefined {
    return this.txQService.dequeue(body.lockIndex);
  }

  @Get('/item/:id')
  getItem(@Param('id') itemId: string): DependencyQueueItem | undefined {
    return this.txQService.getItemById(itemId);
  }
}
