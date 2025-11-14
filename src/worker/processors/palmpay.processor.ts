import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { PalmpayService } from 'src/domain/wallet/wallet-providers/palmpay/palmpay.service';
import { SterlingService } from 'src/domain/wallet/wallet-providers/sterling/sterling.service';

@Processor('palmpay-queue')
export class PalmpayProcessor {
  private readonly logger = new Logger(PalmpayProcessor.name);

  constructor(private readonly palmpayService: PalmpayService) {}

  @Process('palmpay-outflow-tx')
  handlePayedInflow(job: Job) {
    this.logger.debug('PALMPAY OUTFLOW TX...');
    return new Promise((resolve, reject) => {
      this.palmpayService
        .handleOutflow(job.data)
        .then((resp) => {
          this.logger.debug(resp);
          this.logger.debug('PALMPAY OUTFLOW TX... DONE');
          resolve(resp);
        })
        .catch((err) => {
          this.logger.error(err);
          reject(err);
        });
    });
  }
}
