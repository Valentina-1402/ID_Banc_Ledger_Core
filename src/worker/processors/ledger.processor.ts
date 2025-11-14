import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { WalletService } from 'src/domain/wallet/wallet.service';

@Processor('ledger-queue')
export class LedgerProcessor {
  private readonly logger = new Logger(LedgerProcessor.name);

  constructor(
    private readonly walletService: WalletService, // private readonly walletService: WalletService,
  ) {}

  @Process('ledger-health-check')
  ledgerHealthCheck(payload: Job) {
    this.logger.debug('LEDGER HEALTH CHECK...');

    this.walletService.runHealthChecks().then((report) => {
      if (report.unbalancedWallets.length) {
        // TODO: SEND ALERT EMAIL HERE
        this.logger.error('Account Not Balanced...');
        this.logger.debug(JSON.stringify(report.unbalancedWallets));
      } else {
        // TODO: SEND INFO EMAIL
        this.logger.debug('HEALTH CHECKS COMPLETED... ALL WALLET IS BALANCED.');
      }
    });
  }
}
