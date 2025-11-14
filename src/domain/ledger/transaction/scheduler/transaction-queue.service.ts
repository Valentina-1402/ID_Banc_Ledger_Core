import { Injectable, Logger } from '@nestjs/common';
import { AppException, AppInputException } from '../../../../core/exceptions';
import { DependencyQueueItem, TransactionInput } from '../../interfaces';
import { MultiMap } from './data-structures';
import axios from 'axios';

@Injectable()
export class TransactionQueueService {
  logger: Logger = new Logger('Tx Scheduler');
  transactions: string[] = [];
  dependencyQ = new Map<string, DependencyQueueItem>();

  accountsMap = new MultiMap<
    string,
    {
      accountNumber: string;
      lockOwners: Set<string>;
    }
  >();
  lockIndex = 0;

  LEDGER_HOST: string = process.env.LEDGER_QUEUE_HOST ?? '';

  async enqueue(transaction: TransactionInput): Promise<{
    lockIndex: string;
    immediate: boolean;
  }> {
    try {
      const resp = await axios.post(`http://${this.LEDGER_HOST}:3002/enqueue`, {
        ...transaction,
      });

      if (!resp.data && !resp.data.lockIndex) {
        throw new AppInputException('Could not queue transaction!!!');
      }

      return {
        immediate: resp.data.immediate,
        lockIndex: resp.data.lockIndex,
      };
    } catch (e) {
      throw e;
    }
  }

  async getItemById(lockId: string): Promise<DependencyQueueItem | undefined> {
    try {
      const resp = await axios.get(
        `http://${this.LEDGER_HOST}:3002/item/${lockId}`,
      );

      if (!resp.data) {
        throw new AppInputException('Could not fetch transaction item!!!');
      }

      const item = resp.data as DependencyQueueItem;

      return item;
    } catch (e) {
      throw e;
    }
  }

  async dequeue(lockId: string): Promise<DependencyQueueItem | undefined> {
    console.log('DEQUEU called with:', lockId);
    try {
      const resp = await axios.post(`http://${this.LEDGER_HOST}:3002/dequeue`, {
        lockIndex: lockId,
      });

      if (!resp.data) {
        throw new AppInputException('Could not dequeue transaction!!!');
      }

      const item = resp.data as DependencyQueueItem;

      return item;
    } catch (e) {
      throw e;
    }
  }

  schedule(params: {
    txRequest: TransactionInput;
    onReady: (input: TransactionInput) => Promise<any>;
  }): Promise<DependencyQueueItem> {
    this.logger.log(`scheduling - ${JSON.stringify(params.txRequest)}`);
    let interval: NodeJS.Timer;

    return new Promise(async (resolve, reject) => {
      const lockResponse = await this.enqueue(params.txRequest);
      let isProcessing = false;
      const cb = () => {
        if (isProcessing) return;

        isProcessing = true;

        this.getItemById(lockResponse.lockIndex)
          .then(async (item) => {
            if (!item) {
              throw new AppException('Invalid Transaction Queue item');
            }

            if (item.dependencies.length === 0) {
              clearInterval(interval);
              this.logger.debug(`Done with: ${lockResponse.lockIndex}`);
              console.log(item.tx, item.lockId);

              try {
                await params.onReady(item.tx);
                await this.dequeue(item.lockId);
                isProcessing = false;
                resolve(item);
              } catch (e) {
                await this.dequeue(item.lockId);
                isProcessing = false;
                reject(e);
              }
            } else {
              isProcessing = false;
            }
          })
          .catch((e) => {
            isProcessing = false;
            reject(e);
          });
      };
      interval = setInterval(cb, 5);
    });
  }
}
