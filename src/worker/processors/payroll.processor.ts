import { Process, Processor } from '@nestjs/bull';
import { Inject, Logger } from '@nestjs/common';
import { Job } from 'bull';
import { APP_REPOSITORIES } from 'src/core/constants';
import PayrollModel from 'src/core/database/models/payroll.model';
import { PayrollRepository } from 'src/core/database/repositories/payroll/payroll.repo';
import { AppInputException } from 'src/core/exceptions';
import { IWallet } from 'src/core/types/models/wallet.representation';
import { SnapshotService } from 'src/domain/payroll/snapshot/snapshot.service';
import {
  PayslipSnapshot,
  WorkingSnapshot,
} from 'src/domain/payroll/snapshot/types';
import { PayedService } from 'src/domain/wallet/wallet-providers/payed/payed.service';
import { WalletService } from 'src/domain/wallet/wallet.service';

@Processor('payroll-queue')
export class PayrollProcessor {
  private readonly logger = new Logger(PayrollProcessor.name);

  constructor(
    private readonly walletService: WalletService,
    private readonly payedService: PayedService,
    private readonly payrollSnapshotService: SnapshotService,
    @Inject(APP_REPOSITORIES.PAYROLL)
    private readonly payrollRepository: PayrollRepository,
  ) {}

  @Process('payroll-execute')
  async executePayroll(payload: Job) {
    this.logger.debug('EXECUTING PAYROLL...');

    const workingSnapshot = <WorkingSnapshot>payload.data.workingSnapshot;
    const orgWallet = <IWallet>payload.data.organizationWallet;
    const payroll = await this.payrollRepository.findByPk(
      workingSnapshot.payrollSnapshot.id,
    );

    if (!payroll) {
      throw new AppInputException('Invalid Payroll!');
    }

    for (const p of workingSnapshot.payrollSnapshot.payslips) {
      if (p.shouldBePaid) {
        try {
          const internalDisbursementSuccessful =
            await this.handleInternalDisbursement({
              payslipSnapshot: p,
              organizationAccountNumber: orgWallet.accountNumber,
              organizationId:
                workingSnapshot.payrollSnapshot.payrollProfile.organizationId,
              payroll,
              workingSnapshot,
            });

          if (internalDisbursementSuccessful) {
            await this.handleExternalDisbursement({
              payslipSnapshot: p,
              organizationAccountNumber: orgWallet.accountNumber,
              organizationId:
                workingSnapshot.payrollSnapshot.payrollProfile.organizationId,
              payroll,
              workingSnapshot,
            });
          }
        } catch (e) {
          console.log('Payroll Error:', e);
        }
      }
    }

    this.logger.debug('DONE EXECUTING PAYROLL.');
  }

  @Process('payslip-retry')
  async retryPayslip(payload: Job) {
    this.logger.debug('RETRYING PAYSLIPSL...');

    const workingSnapshot = <WorkingSnapshot>payload.data.workingSnapshot;
    const payroll = await this.payrollRepository.findByPk(
      workingSnapshot.payrollSnapshot.id,
    );

    if (!payroll) {
      throw new AppInputException('Invalid Payroll!');
    }

    const orgWallet = <IWallet>payload.data.organizationWallet;
    const payslipId = payload.data.payslipId;

    for (const p of workingSnapshot.payrollSnapshot.payslips) {
      if (payslipId && payslipId !== p.id) {
        continue;
      }

      if (p.shouldBePaid) {
        try {
          if (!p.internalDisbursement) {
            const internalDisbursementSuccessful =
              await this.handleInternalDisbursement({
                payslipSnapshot: p,
                organizationAccountNumber: orgWallet.accountNumber,
                organizationId:
                  workingSnapshot.payrollSnapshot.payrollProfile.organizationId,
                payroll,
                workingSnapshot,
              });

            if (internalDisbursementSuccessful) {
              await this.handleExternalDisbursement({
                payslipSnapshot: p,
                organizationAccountNumber: orgWallet.accountNumber,
                organizationId:
                  workingSnapshot.payrollSnapshot.payrollProfile.organizationId,
                payroll,
                workingSnapshot,
              });
            }
          } else {
            await this.handleExternalDisbursement({
              payslipSnapshot: p,
              organizationAccountNumber: orgWallet.accountNumber,
              organizationId:
                workingSnapshot.payrollSnapshot.payrollProfile.organizationId,
              payroll,
              workingSnapshot,
            });
          }
        } catch (e) {
          console.log('Retry Error:', e);
        }
      }
    }

    this.logger.debug('DONE.');
  }

  private async handleInternalDisbursement(params: {
    payslipSnapshot: PayslipSnapshot;
    organizationAccountNumber: string;
    organizationId: string;
    payroll: PayrollModel;
    workingSnapshot: WorkingSnapshot;
  }): Promise<boolean> {
    console.log(
      'Internal Disbursement for Payslip:',
      params.payslipSnapshot.id,
    );
    if (params.payslipSnapshot.shouldBePaid) {
      try {
        const toAccount = await this.walletService.getUserAccountByWalletId(
          params.payslipSnapshot.payrollBeneficiary.internalWalletId,
        );
        const resp = await this.walletService.walletToWalletTransfer({
          amount: params.payslipSnapshot.netPay, // TODO: add associated fees
          memo: 'salary payment',
          toAccountNumber: toAccount.accountNumber,
          fromAccountNumber: params.organizationAccountNumber,
          organizationId: params.organizationId,
          ownerId: params.payslipSnapshot.payrollBeneficiary.userId,
          clientRef: `payroll_internal_disbursement_${params.organizationId}_${params.payroll.payrollProfileId}_${params.payslipSnapshot.id}`,
        });

        params.payslipSnapshot.internalDisbursementTransactionId = `${resp.txId}`;
        params.payslipSnapshot.internalDisbursement = resp.successful;

        if (resp.successful) {
          await this.payrollSnapshotService.updatePayslipDisbursementStatus({
            type: 'internal',
            workingSnapshot: params.workingSnapshot,
            payrollModel: params.payroll,
            payslip: params.payslipSnapshot,
          });

          return true;
        }

        return false;
      } catch (e) {
        console.log('Internal Disbursement Error:', e);
        return false;
      }
    }

    return false;
  }

  private async handleExternalDisbursement(params: {
    payslipSnapshot: PayslipSnapshot;
    organizationAccountNumber: string;
    organizationId: string;
    payroll: PayrollModel;
    workingSnapshot: WorkingSnapshot;
  }): Promise<boolean> {
    console.log(
      'Internal Disbursement for Payslip:',
      params.payslipSnapshot.id,
    );
    if (
      params.payslipSnapshot.shouldBePaid &&
      params.payslipSnapshot.internalDisbursement
    ) {
      try {
        const fromAccount = await this.walletService.getUserAccountByWalletId(
          params.payslipSnapshot.payrollBeneficiary.internalWalletId,
        );
        await this.payedService.initiateExternalBankTransfer({
          fromWalletAccountNumber: fromAccount.accountNumber,
          toExternalAccountNumber:
            params.payslipSnapshot.payrollBeneficiary.accountNumber,
          memo: `Salary payment for ${params.payslipSnapshot.payrollBeneficiary.accountName}`,
          accountName: params.payslipSnapshot.payrollBeneficiary.accountName,
          ownerId: fromAccount.ownerId,
          amount: params.payslipSnapshot.netPay,
          bankName: 'Sterling',
          bankCode: params.payslipSnapshot.payrollBeneficiary.bankId,
          clientRef: `payroll_external_disbursement_${params.organizationId}_${params.payroll.payrollProfileId}_${params.payslipSnapshot.id}`,
        });
 
        // params.payslipSnapshot.externalDisbursementTransactionId = `${resp.txId}`;
        params.payslipSnapshot.externalDisbursement = true;

        await this.payrollSnapshotService.updatePayslipDisbursementStatus({
          type: 'external',
          workingSnapshot: params.workingSnapshot,
          payrollModel: params.payroll,
          payslip: params.payslipSnapshot,
        });

        return false;
      } catch (e) {
        console.log('Internal Disbursement Error:', e);
        return false;
      }
    }

    return false;
  }
}
