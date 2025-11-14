import { Injectable, Logger } from '@nestjs/common';
import { AppException } from '../core/exceptions';
import { MultiMap } from './data-structures';
import { DependencyQueueItem, TransactionInput } from './queue.types';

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

  enqueue(transaction: TransactionInput): {
    lockIndex: string;
    immediate: boolean;
  } {
    let immediate = true;
    this.lockIndex += 1;
    const lockId = this.generateLockId();
    const dependencies: string[] = [];
    let depSet = new Set<string>();

    for (const entry of transaction.entries) {
      const account = this.accountsMap.get(entry.accountNumber);

      if (account) {
        immediate = false;
        depSet = new Set([...depSet.values(), ...account.lockOwners]);
        account.lockOwners.add(lockId);
        this.accountsMap.updateAndIncrease(account.accountNumber, account);
      } else {
        this.accountsMap.set(entry.accountNumber, {
          accountNumber: entry.accountNumber,
          lockOwners: new Set([lockId]),
        });
      }
    }

    for (const v of depSet.values()) {
      dependencies.push(v);
    }

    this.transactions.push(lockId);
    this.dependencyQ.set(lockId, {
      tx: transaction,
      lockId,
      dependencies,
    });

    return {
      immediate,
      lockIndex: lockId,
    };
  }

  getItemById(lockId: string): DependencyQueueItem | undefined {
    return this.dependencyQ.get(lockId);
  }

  dequeue(lockId: string): DependencyQueueItem | undefined {
    const input = this.dependencyQ.get(lockId);

    if (input) {
      for (const entry of input.tx.entries) {
        const account = this.accountsMap.remove(entry.accountNumber);

        if (!account) continue;

        account.lockOwners.delete(input.lockId);
        this.accountsMap.update(entry.accountNumber, account);
      }

      let lockIndex = -1;

      for (let i = 0; i < this.transactions.length; i++) {
        const lockId = this.transactions[i];
        const t = this.dependencyQ.get(lockId);

        if (lockId === input.lockId) {
          lockIndex = i;
        }

        if (t && t.dependencies.includes(input.lockId)) {
          const i = t.dependencies.indexOf(input.lockId);
          if (i > -1) {
            t.dependencies.splice(i, 1);
          }
        }
      }

      if (lockIndex > 0) {
        this.transactions.splice(lockIndex, 1);
      }

      return input;
    }
  }

  schedule(params: {
    txRequest: TransactionInput;
    onReady: (input: TransactionInput) => Promise<any>;
  }): Promise<DependencyQueueItem> {
    this.logger.log(`scheduling - ${params.txRequest}`);
    let interval: NodeJS.Timer;

    return new Promise((resolve, reject) => {
      const lockResponse = this.enqueue(params.txRequest);
      const cb = () => {
        const item = this.getItemById(lockResponse.lockIndex);
        if (!item) {
          throw new AppException('Invalid Transaction Queue item');
        }

        if (item.dependencies.length === 0) {
          clearInterval(interval);
          this.logger.debug(`Done with: ${lockResponse.lockIndex}`);

          params
            .onReady(item.tx)
            .then(() => {
              this.dequeue(item.lockId);
              resolve(item);
            })
            .catch((e) => {
              this.dequeue(item.lockId);
              reject(e);
            });
        }
      };
      interval = setInterval(cb, 5);
    });
  }

  generateLockId(): string {
    return 'lock_' + this.lockIndex.toString(); // TODO: change this lock ID implementation
  }
}
