import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { PayrollSlipRepository } from 'src/core/database/repositories/payroll/payroll-slip.repo';
import { PayrollRepository } from 'src/core/database/repositories/payroll/payroll.repo';
import { AppInputException } from 'src/core/exceptions';
import { PayBreakdownSnapshot } from 'src/core/types/models/payroll.representation';
import {
  PayBreakdownType,
  PayrollSnapshot,
  PayslipSnapshot,
  WorkingSnapshot,
} from './types';
import PayrollModel from 'src/core/database/models/payroll.model';
import PayrollSlipModel from 'src/core/database/models/payroll-slip.model';
import { PAYROLL_STATUS } from 'src/core/types/enums/payroll.enums';
// import { Op } from 'sequelize';

@Injectable()
export class SnapshotService {
  constructor(
    @Inject(APP_REPOSITORIES.PAYROLL_SLIP)
    private readonly payrollSlipRepository: PayrollSlipRepository,
    @Inject(APP_REPOSITORIES.PAYROLL)
    private readonly payrollRepository: PayrollRepository,
  ) {}

  async addPaybreakdown(params: {
    breakdownType: PayBreakdownType;
    breakdown: PayBreakdownSnapshot;
    beneficiaryId?: string;
    payrollId: string;
  }): Promise<void> {
    // get PayrollId
    const payroll = await this.payrollRepository.findByPk(params.payrollId);

    if (!payroll) {
      throw new AppInputException('Invalid Payroll');
    }

    let workingSnapshot = payroll.snapshot;

    if (!workingSnapshot) {
      throw new AppInputException('Invalid snapshot');
    }

    const payrollSnapshot = workingSnapshot.payrollSnapshot;

    if (params.beneficiaryId) {
      const payslip = await this.payrollSlipRepository.findOne({
        where: {
          payrollId: params.payrollId,
          payrollBeneficiaryId: params.beneficiaryId,
        },
      });

      if (!payslip) {
        throw new AppInputException('Beneficiary not in the given payroll');
      }

      workingSnapshot = this.addBreakdownToPayslip({
        breakdown: params.breakdown,
        breakdownType: params.breakdownType,
        workingSnapshot,
        payslipId: payslip.id,
      });
    } else {
      for (const payslipSnapshot of payrollSnapshot.payslips) {
        workingSnapshot = this.addBreakdownToPayslip({
          breakdownType: params.breakdownType,
          breakdown: params.breakdown,
          payslipId: payslipSnapshot.id,
          workingSnapshot,
        });
      }
    }

    // save snapshot to db
    payroll.snapshot = workingSnapshot;
    await this.savePayroll(payroll);
  }

  async removePaybreakdown(params: {
    breakdownType: PayBreakdownType;
    breakdownId: string;
    beneficiaryId?: string;
    payrollId: string;
  }): Promise<void> {
    // get PayrollId
    const payroll = await this.payrollRepository.findByPk(params.payrollId);

    if (!payroll) {
      throw new AppInputException('Invalid Payroll');
    }

    let workingSnapshot = payroll.snapshot;

    if (!workingSnapshot) {
      throw new AppInputException('Invalid snapshot');
    }

    const payrollSnapshot = workingSnapshot.payrollSnapshot;

    if (params.beneficiaryId) {
      const payslip = await this.payrollSlipRepository.findOne({
        where: {
          payrollId: params.payrollId,
          payrollBeneficiaryId: params.beneficiaryId,
        },
      });

      if (!payslip) {
        throw new AppInputException('Beneficiary not in the given payroll');
      }

      workingSnapshot = this.removeBreakdownFromPayslip({
        breakdownId: params.breakdownId,
        breakdownType: params.breakdownType,
        workingSnapshot,
        payslipId: payslip.id,
      });
    } else {
      for (const payslipSnapshot of payrollSnapshot.payslips) {
        workingSnapshot = this.removeBreakdownFromPayslip({
          breakdownType: params.breakdownType,
          breakdownId: params.breakdownId,
          payslipId: payslipSnapshot.id,
          workingSnapshot,
        });
      }
    }

    // save snapshot to db
    payroll.snapshot = workingSnapshot;
    // await payroll.save();
    await this.savePayroll(payroll);
  }

  async updatePaybreakdown(params: {
    breakdownType: PayBreakdownType;
    breakdown: PayBreakdownSnapshot;
    beneficiaryId?: string;
    payrollId: string;
  }): Promise<void> {
    // get PayrollId
    const payroll = await this.payrollRepository.findByPk(params.payrollId);

    if (!payroll) {
      throw new AppInputException('Invalid Payroll');
    }

    let workingSnapshot = payroll.snapshot;

    if (!workingSnapshot) {
      throw new AppInputException('Invalid snapshot');
    }

    const payrollSnapshot = workingSnapshot.payrollSnapshot;

    if (params.beneficiaryId) {
      const payslip = await this.payrollSlipRepository.findOne({
        where: {
          payrollId: params.payrollId,
          payrollBeneficiaryId: params.beneficiaryId,
        },
      });

      if (!payslip) {
        throw new AppInputException('Beneficiary not in the given payroll');
      }

      workingSnapshot = this.updatePayslipBreakdown({
        breakdown: params.breakdown,
        breakdownType: params.breakdownType,
        workingSnapshot,
        payslipId: payslip.id,
      });
    } else {
      for (const payslipSnapshot of payrollSnapshot.payslips) {
        workingSnapshot = this.updatePayslipBreakdown({
          breakdownType: params.breakdownType,
          breakdown: params.breakdown,
          payslipId: payslipSnapshot.id,
          workingSnapshot,
        });
      }
    }

    // save snapshot to db
    payroll.snapshot = workingSnapshot;
    await this.savePayroll(payroll);
  }

  getPayslipById(payslipId: string, payroll: PayrollModel): PayslipSnapshot {
    const workingSnapshot = payroll.snapshot;

    if (!workingSnapshot) {
      throw new AppInputException('Invalid snapshot');
    }

    const payrollSnapshot = workingSnapshot.payrollSnapshot;
    const payslipPosition = workingSnapshot.payslipMap[payslipId];

    if (!payslipPosition) {
      throw new AppInputException('Payslip position not found!!!');
    }

    const payslipSnapshot = payrollSnapshot.payslips[payslipPosition.position];

    if (!payslipSnapshot) {
      throw new AppInputException('Invalid payslip snapshot!!!');
    }

    return payslipSnapshot;
  }

  async setPayslipStatus(
    payslip: PayrollSlipModel,
    shouldBePaid: boolean,
  ): Promise<PayslipSnapshot> {
    const payroll = await this.payrollRepository.findByPk(payslip.payrollId);

    if (!payroll) {
      throw new AppInputException('Invalid payroll!!!');
    }

    const workingSnapshot = payroll.snapshot;

    if (!workingSnapshot) {
      throw new AppInputException('Invalid snapshot');
    }

    const payrollSnapshot = workingSnapshot.payrollSnapshot;
    const payslipPosition = workingSnapshot.payslipMap[payslip.id];

    if (!payslipPosition) {
      throw new AppInputException('Payslip position not found!!!');
    }

    const payslipSnapshot = payrollSnapshot.payslips[payslipPosition.position];

    if (!payslipSnapshot) {
      throw new AppInputException('Invalid payslip snapshot!!!');
    }
    payslipSnapshot.shouldBePaid = shouldBePaid;

    if (shouldBePaid) {
      payrollSnapshot.totalNetSalary += payslipSnapshot.netPay;
      payrollSnapshot.totalGrossSalary += payslip.grossPay;
    } else {
      payrollSnapshot.totalNetSalary -= payslipSnapshot.netPay;
      payrollSnapshot.totalGrossSalary -= payslip.grossPay;
    }

    // save snapshot to db
    payroll.snapshot = {
      ...workingSnapshot,
      payrollSnapshot,
    };

    await this.savePayroll(payroll);

    return payslipSnapshot;
  }

  async updatePayslip(params: {
    payslip: PayrollSlipModel;
    payroll: PayrollModel;
    payslipSnapshot: PayslipSnapshot;
  }): Promise<void> {
    // console.log('Updating payslip:', params.payslip.id)
    const workingSnapshot = params.payroll.snapshot;

    if (!workingSnapshot) {
      throw new AppInputException('Invalid Payroll snapshot');
    }

    const payrollSnapshot = workingSnapshot.payrollSnapshot;
    const payslipMap = workingSnapshot.payslipMap;
    const payslipSnapshotData = payslipMap[params.payslip.id];

    if (payslipSnapshotData) {
      // console.log('Found payslip...', payslipSnapshotData)
      const payslipSnapshotPosition = payslipSnapshotData.position;
      const payslipSnapshot = payrollSnapshot.payslips[payslipSnapshotPosition];

      //   params.payroll.totalGrossSalary -= payslipSnapshot.grossPay;
      //   params.payroll.totalNetSalary -= payslipSnapshot.netPay;
      //   params.payroll.totalGrossSalary += params.payslip.grossPay;
      //   params.payroll.totalNetSalary += params.payslip.netPay;

      payrollSnapshot.totalGrossSalary -= payslipSnapshot.grossPay;
      payrollSnapshot.totalNetSalary -= payslipSnapshot.netPay;
      payrollSnapshot.totalGrossSalary += params.payslipSnapshot.grossPay;
      payrollSnapshot.totalNetSalary += params.payslipSnapshot.netPay;

      payrollSnapshot.payslips[payslipSnapshotPosition] = params.payslipSnapshot;

      console.log('Updated payslip...', payslipSnapshot)
    } else {
      payslipMap[params.payslip.id] = {
        position: payrollSnapshot.payslips.length,
      };
      payrollSnapshot.payslips.push(params.payslipSnapshot);
      payrollSnapshot.employeeCount += 1;
      payrollSnapshot.totalGrossSalary += params.payslipSnapshot.grossPay;
      payrollSnapshot.totalNetSalary += params.payslipSnapshot.netPay;

      // console.log('No Payslip Found, inserting new...', {
      //   position: payrollSnapshot.payslips.length,
      // })
    }

    params.payroll.snapshot = {
      payrollSnapshot,
      payslipMap,
    };

    await this.savePayroll(params.payroll);
  }

  async updatePayrollStatus(params: {
    payroll: PayrollModel;
    status: PAYROLL_STATUS;
  }): Promise<PayrollSnapshot> {
    const snapshot = params.payroll.snapshot;

    if (!snapshot) {
      throw new AppInputException('Invalid snapshot');
    }

    params.payroll.status = params.status;
    snapshot.payrollSnapshot.status = params.status;

    params.payroll.snapshot = {
      ...snapshot,
    };

    await this.savePayroll(params.payroll);

    return snapshot.payrollSnapshot;
  }

  async updatePayrollExecutionParam(params: {
    payroll: PayrollModel;
  }): Promise<PayrollSnapshot> {
    const snapshot = params.payroll.snapshot;

    if (!snapshot) {
      throw new AppInputException('Invalid snapshot');
    }

    snapshot.payrollSnapshot.executed = true;
    snapshot.payrollSnapshot.executedAt = new Date().getTime().toString();

    params.payroll.executed = true;
    params.payroll.executedAt = snapshot.payrollSnapshot.executedAt;
    params.payroll.snapshot = {
      ...snapshot,
    };

    await this.savePayroll(params.payroll);

    return snapshot.payrollSnapshot;
  }

  // async updateDisbursementStatus(params: {
  //   type: 'internal' | 'external';
  //   workingSnapshot: WorkingSnapshot;
  // }): Promise<void> {
  //   const payroll = await this.payrollRepository.findByPk(
  //     params.workingSnapshot.payrollSnapshot.id,
  //   );

  //   if (!payroll) {
  //     throw new AppInputException('Invalid Payroll!');
  //   }

  //   const payslipIds: string[] = [];
  //   const payslipMap = new Map<string, PayslipSnapshot>();

  //   for (const ps of params.workingSnapshot.payrollSnapshot.payslips) {
  //     payslipIds.push(ps.id);
  //     payslipMap.set(ps.id, ps);
  //   }

  //   const payslips = await this.payrollSlipRepository.findAll({
  //     where: {
  //       id: {
  //         [Op.in]: payslipIds,
  //       },
  //     },
  //   });

  //   for (const payslip of payslips) {
  //     const ps = payslipMap.get(payslip.id);

  //     if (ps) {
  //       payslip.internalDisbursement = ps.internalDisbursement;
  //       payslip.internalDisbursementTransactionId =
  //         ps.internalDisbursementTransactionId;

  //       await payslip.save();
  //     }
  //   }

  //   // save snapshot to db
  //   payroll.snapshot = {
  //     ...params.workingSnapshot,
  //     payslipMap: params.workingSnapshot.payslipMap,
  //   };
  //   await this.savePayroll(payroll);
  // }

  async updatePayslipDisbursementStatus(params: {
    type: 'internal' | 'external';
    workingSnapshot: WorkingSnapshot;
    payslip: PayslipSnapshot;
    payrollModel: PayrollModel;
  }): Promise<void> {
    const payslip = await this.payrollSlipRepository.findByPk(
      params.payslip.id,
    );

    if (!payslip) {
      throw new AppInputException('Invalid payslip snapshot');
    }

    if (params.type === 'internal') {
      payslip.internalDisbursement = params.payslip.internalDisbursement;
      payslip.internalDisbursementTransactionId =
        params.payslip.internalDisbursementTransactionId;

      await payslip.save();
    } else {
      payslip.internalDisbursement = params.payslip.internalDisbursement;
      // payslip.internalDisbursementTransactionId =
      //   params.payslip.internalDisbursementTransactionId;

      await payslip.save();
    }

    // save snapshot to db
    params.payrollModel.snapshot = {
      ...params.workingSnapshot,
      payslipMap: params.workingSnapshot.payslipMap,
    };
    await this.savePayroll(params.payrollModel);
  }

  async savePayroll(payroll: PayrollModel): Promise<void> {
    payroll.changed('snapshot', true);
    await payroll.save();
  }

  private addBreakdownToPayslip(params: {
    breakdown: PayBreakdownSnapshot;
    breakdownType: PayBreakdownType;
    payslipId: string;
    workingSnapshot: WorkingSnapshot;
  }): WorkingSnapshot {
    const payrollSnapshot = params.workingSnapshot.payrollSnapshot;
    const payslipMap = params.workingSnapshot.payslipMap;
    const payslipSnapshotData = payslipMap[params.payslipId];
    const payslipSnapshotPosition = payslipSnapshotData.position;
    const payslipSnapshot = payrollSnapshot.payslips[payslipSnapshotPosition];

    if (!payslipSnapshot) {
      throw new AppInputException('Invalid payslip snapshot');
    }

    payslipSnapshot.payBreakdowns.push(params.breakdown);

    switch (params.breakdownType) {
      case 'item':
        console.log('Item');
        break;
      case 'addon':
        payrollSnapshot.totalNetSalary += params.breakdown.amount;
        payslipSnapshot.netPay += params.breakdown.amount;
        break;
      case 'tax':
        payrollSnapshot.totalNetSalary += params.breakdown.amount;
        payslipSnapshot.netPay += params.breakdown.amount;
        break;
      case 'exemption':
        payrollSnapshot.totalNetSalary += params.breakdown.amount;
        payslipSnapshot.netPay += params.breakdown.amount;
        break;
    }

    return {
      payrollSnapshot,
      payslipMap,
    };
  }

  private removeBreakdownFromPayslip(params: {
    breakdownId: string;
    breakdownType: PayBreakdownType;
    payslipId: string;
    workingSnapshot: WorkingSnapshot;
  }): WorkingSnapshot {
    const payrollSnapshot = params.workingSnapshot.payrollSnapshot;
    const payslipMap = params.workingSnapshot.payslipMap;
    const payslipSnapshotData = payslipMap[params.payslipId];
    const payslipSnapshotPosition = payslipSnapshotData.position;
    const payslipSnapshot = payrollSnapshot.payslips[payslipSnapshotPosition];

    if (!payslipSnapshot) {
      throw new AppInputException('Invalid payslip snapshot');
    }

    for (let i = 0; i < payslipSnapshot.payBreakdowns.length; i++) {
      const pbd = payslipSnapshot.payBreakdowns[i];
      if (pbd.id === params.breakdownId || pbd.itemId === params.breakdownId) {
        payslipSnapshot.payBreakdowns.splice(i, 1);

        switch (params.breakdownType) {
          case 'item':
            console.log('Item');
            break;
          case 'addon':
            payrollSnapshot.totalNetSalary -= pbd.amount;
            payslipSnapshot.netPay -= pbd.amount;
            break;
          case 'tax':
            payrollSnapshot.totalNetSalary -= pbd.amount;
            payslipSnapshot.netPay -= pbd.amount;
            break;
          case 'exemption':
            payrollSnapshot.totalNetSalary -= pbd.amount;
            payslipSnapshot.netPay -= pbd.amount;
            break;
        }
      }
    }

    return {
      payrollSnapshot,
      payslipMap,
    };
  }

  private updatePayslipBreakdown(params: {
    breakdown: PayBreakdownSnapshot;
    breakdownType: PayBreakdownType;
    payslipId: string;
    workingSnapshot: WorkingSnapshot;
  }): WorkingSnapshot {
    const payrollSnapshot = params.workingSnapshot.payrollSnapshot;
    const payslipMap = params.workingSnapshot.payslipMap;
    const payslipSnapshotData = payslipMap[params.payslipId];
    const payslipSnapshotPosition = payslipSnapshotData.position;
    const payslipSnapshot = payrollSnapshot.payslips[payslipSnapshotPosition];

    if (!payslipSnapshot) {
      throw new AppInputException('Invalid payslip snapshot');
    }

    for (let i = 0; i < payslipSnapshot.payBreakdowns.length; i++) {
      const pbd = payslipSnapshot.payBreakdowns[i];
      if (
        pbd.id === params.breakdown.id ||
        pbd.itemId === params.breakdown.id
      ) {
        pbd.description = params.breakdown.description;
        pbd.name = params.breakdown.name;

        const oldAmount = pbd.amount - params.breakdown.amount;
        pbd.amount = params.breakdown.amount;

        switch (params.breakdownType) {
          case 'item':
            console.log('Item');
            break;
          case 'addon':
            payrollSnapshot.totalNetSalary -= oldAmount;
            payslipSnapshot.netPay -= oldAmount;
            payrollSnapshot.totalNetSalary += pbd.amount;
            payslipSnapshot.netPay += pbd.amount;
            break;
          case 'tax':
            payrollSnapshot.totalNetSalary -= oldAmount;
            payslipSnapshot.netPay -= oldAmount;
            payrollSnapshot.totalNetSalary += pbd.amount;
            payslipSnapshot.netPay += pbd.amount;
            break;
          case 'exemption':
            payrollSnapshot.totalNetSalary -= oldAmount;
            payslipSnapshot.netPay -= oldAmount;
            payrollSnapshot.totalNetSalary += pbd.amount;
            payslipSnapshot.netPay += pbd.amount;
            break;
        }
      }
    }

    return {
      payrollSnapshot,
      payslipMap,
    };
  }
}
