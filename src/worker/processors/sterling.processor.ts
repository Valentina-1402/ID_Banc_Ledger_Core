import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { SterlingService } from 'src/domain/wallet/wallet-providers/sterling/sterling.service';

@Processor('sterling-queue')
export class SterlingProcessor {
  private readonly logger = new Logger(SterlingProcessor.name);

  constructor(private readonly sterlingService: SterlingService) {}

  @Process('sterling-inflow-tx')
  handlePayedInflow(job: Job) {
    this.logger.debug('STERLING INFLOW TX...');
    return new Promise((resolve, reject) => {
      this.sterlingService
        .sterlingCallbackHandler(job.data)
        .then((resp) => {
          this.logger.debug(resp);
          this.logger.debug('STERLING INFLOW TX... DONE');
          resolve(resp);
        })
        .catch((err) => {
          this.logger.error(err);
          reject(err);
        });
    });
  }
}
