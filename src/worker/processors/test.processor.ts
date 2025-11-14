import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';

@Processor('ledger-report')
export class TestProcessor {
  private readonly logger = new Logger(TestProcessor.name);

  @Process('ledger-report')
  handleReport(job: Job) {
    this.logger.debug('TEST PROCESSOR: Generating Report...');
    this.logger.debug(job.data);
    this.logger.debug('Report Generated');
  }

  @Process('ledger-balance')
  handleLedgerBalance(job: Job) {
    this.logger.debug('TEST PROCESSOR: Running wallet Balance Job..');
    this.logger.debug(job.data);
    this.logger.debug('Job completed!!!');
  }
}
