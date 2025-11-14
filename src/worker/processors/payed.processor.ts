import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { PayedService } from '../../domain/wallet/wallet-providers/payed/payed.service';

@Processor('payed-queue')
export class PayedProcessor {
  private readonly logger = new Logger(PayedProcessor.name);

  constructor(private readonly payedService: PayedService) {}

  @Process('payed-inflow-tx')
  handlePayedInflow(job: Job) {
    this.logger.debug('PAYED INFLOW TX...');
    this.payedService
      .payedCallbackHandler(job.data)
      .then((resp) => {
        this.logger.debug(resp);
        this.logger.debug('PAYED INFLOW TX... DONE');
      })
      .catch((err) => {
        this.logger.error(err);
      });
  }

  @Process('payed-outflow-tx')
  handlePayedOutflow(job: Job) {
    this.logger.debug('PAYED OUTFLOW TX...');
    this.payedService
      .payedCallbackHandler(job.data)
      .then((resp) => {
        this.logger.debug(resp);
        this.logger.debug('PAYED OUTFLOW TX... DONE');
      })
      .catch((err) => {
        this.logger.error(err);
      });
  }

  @Process('payed-create-account')
  handlePayedCreateAccountAsync(job: Job) {
    this.logger.debug('PAYED CREATE VIRTUAL ACCOUNT...');
    this.payedService
      .linkVirtualAccountAsync(job.data)
      .then((resp) => {
        this.logger.debug(resp);
        this.logger.debug('PAYED CREATE VIRTUAL ACCOUNT... DONE');
      })
      .catch((err) => {
        this.logger.error(err);
      });
  }

  @Process('payed-create-account-sync')
  handlePayedCreateAccountsync(job: Job) {
    this.logger.debug('PAYED CREATE VIRTUAL ACCOUNT...');
    this.payedService
      .linkVirtualAccountSync(job.data)
      .then((resp) => {
        this.logger.debug(resp);
        this.logger.debug('PAYED CREATE VIRTUAL ACCOUNT... DONE');
      })
      .catch((err) => {
        this.logger.error(err);
      });
  }

  @Process('payed-create-account-callback')
  handlePayedCreateAccountCallback(job: Job) {
    this.logger.debug('PAYED CREATE VIRTUAL ACCOUNT CALLBACK...');
    this.payedService
      .payedCallbackHandler(job.data)
      .then((resp) => {
        this.logger.debug(resp);
        this.logger.debug('PAYED CREATE VIRTUAL ACCOUNT CALLBACK... DONE');
      })
      .catch((err) => {
        this.logger.error(err);
      });
  }
}
