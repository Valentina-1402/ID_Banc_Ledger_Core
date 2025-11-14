import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import PayrollAddonModel from 'src/core/database/models/payroll-addon.model';
import PayrollItemModel from 'src/core/database/models/payroll-item.model';
import { PayrollAddonRepository } from 'src/core/database/repositories/payroll/payroll-addon.repo';
import { PayrollItemRepository } from 'src/core/database/repositories/payroll/payroll-item.repo';
import { PayrollProfileRepository } from 'src/core/database/repositories/payroll/payroll-profile.repo';
import { PayrollRepository } from 'src/core/database/repositories/payroll/payroll.repo';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { AppInputException } from 'src/core/exceptions';
import { PayBreakdownSnapshot } from 'src/core/types/models/payroll.representation';
import { PayrollSnapshot } from '../snapshot/types';
import { Op } from 'sequelize';
import { EXEMPTION_TAX_DESCRIPTION, TAX_DESCRIPTION } from '../constants';
import { PayrollUtil } from '../util';
import { PAYROLL_STATUS } from 'src/core/types/enums/payroll.enums';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { SnapshotService } from '../snapshot/snapshot.service';
import { PayrollBeneficiaryRepository } from 'src/core/database/repositories/payroll/payroll-beneficiary.repo';
import { PayrollSlipRepository } from 'src/core/database/repositories/payroll/payroll-slip.repo';

@Injectable()
export class ItemAddonService {
  constructor(
    @Inject(APP_REPOSITORIES.PAYROLL_ITEM)
    private readonly payrollItemRepository: PayrollItemRepository,
    @Inject(APP_REPOSITORIES.PAYROLL_ADDON)
    private readonly payrollAddonRepository: PayrollAddonRepository,
    @Inject(APP_REPOSITORIES.PAYROLL_PROFILE)
    private readonly payrollProfileRepository: PayrollProfileRepository,
    @Inject(APP_REPOSITORIES.PAYROLL)
    private readonly payrollRepository: PayrollRepository,
    @Inject(APP_REPOSITORIES.PAYROLL_BENEFICIARY)
    private readonly payrollBeneficiaryRepository: PayrollBeneficiaryRepository,
    @Inject(APP_REPOSITORIES.PAYROLL_SLIP)
    private readonly payslipRepository: PayrollSlipRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
    private eventEmitter: EventEmitter2,
    private readonly snapshotService: SnapshotService,
  ) {}
  async addPayrollItem(params: {
    name: string;
    percentage: number;
    payrollProfileId: string;
  }): Promise<PayrollItemModel> {
    const payrollProfile = await this.payrollProfileRepository.findByPk(
      params.payrollProfileId,
    );

    if (!payrollProfile) {
      throw new AppInputException('Unrecognized Payroll Registry!');
    }

    const payrollItem = await this.payrollItemRepository.findOne({
      where: {
        name: params.name,
        payrollProfileId: payrollProfile.id,
      },
    });

    if (payrollItem) {
      throw new AppInputException(
        'Payroll Item with same name already exists!!!',
      );
    }

    const newPayrollItem = this.payrollItemRepository.create({
      payrollProfileId: payrollProfile.id,
      name: params.name,
      percentage: params.percentage,
    });

    // TODO: this might be inefficient in the sense that the organization might have many pending payrolls that are yet to be executed.
    this.eventEmitter.emit('payroll.recalculate.all', {
      profileId: payrollProfile.id,
    });

    return newPayrollItem;
  }

  async updatePayrollItem(params: {
    name?: string;
    percentage?: number;
    payrollItemId: string;
  }): Promise<PayrollItemModel> {
    const payrollItem = await this.payrollItemRepository.findByPk(
      params.payrollItemId,
    );

    if (!payrollItem) {
      throw new AppInputException('Unrecognized Payroll Item!');
    }

    if (params.name) {
      payrollItem.name = params.name;
    }

    if (params.percentage) {
      payrollItem.percentage = params.percentage;
    }

    await payrollItem.save();

    this.eventEmitter.emit('payroll.recalculate.all', {
      profileId: payrollItem.payrollProfileId,
    });

    return payrollItem;
  }

  async listPayrollItems(params: {
    payrollProfileId: string;
  }): Promise<PayrollItemModel[]> {
    const registry = await this.payrollProfileRepository.findByPk(
      params.payrollProfileId,
    );

    if (!registry) {
      throw new AppInputException('Organization not setup for payroll!!!');
    }

    const payrollItems = await this.payrollItemRepository.findAll({
      where: {
        payrollProfileId: registry.id,
      },
    });

    return payrollItems;
  }

  async removePayrollItem(input: { id: string }): Promise<void> {
    const payrollItem = await this.payrollItemRepository.findOne({
      where: {
        id: input.id,
      },
    });

    if (!payrollItem) {
      throw new AppInputException('Unrecognized payroll Item!');
    }

    await payrollItem.destroy();

    this.eventEmitter.emit('payroll.recalculate.all', {
      profileId: payrollItem.payrollProfileId,
    });
  }

  async addPayrollAddon(input: {
    amount: number;
    description: string;
    payrollId: string;
    userId?: string;
  }): Promise<PayrollAddonModel> {
    const payroll = await this.payrollRepository.findByPk(input.payrollId);

    if (!payroll) throw new AppInputException('Unreconized Payroll!');

    if (input.userId) {
      const user = await this.userRepository.findByPk(input.userId);

      if (!user) throw new AppInputException('Unrecognized User!');

      const addon = await this.payrollAddonRepository.create({
        description: input.description,
        amount: input.amount,
        payrollId: payroll.id,
        userId: input.userId,
      });

      const beneficiary = await this.payrollBeneficiaryRepository.findOne({
        where: {
          userId: user.id,
        },
      });

      if (!beneficiary) {
        throw new AppInputException('Invalid beneficiary');
      }

      await this.snapshotService.addPaybreakdown({
        breakdown: this.computeAddon(addon),
        breakdownType: 'addon',
        payrollId: payroll.id,
        beneficiaryId: beneficiary.id,
      });

      return addon;
    } else {
      const addon = await this.payrollAddonRepository.create({
        description: input.description,
        amount: input.amount,
        payrollId: payroll.id,
      });

      await this.snapshotService.addPaybreakdown({
        breakdown: this.computeAddon(addon),
        breakdownType: 'addon',
        payrollId: payroll.id,
      });

      return addon;
    }
  }

  async listPayrollAddons(params: {
    payrollId: string;
  }): Promise<PayrollAddonModel[]> {
    const payrollAddons = await this.payrollAddonRepository.findAll({
      where: {
        payrollId: params.payrollId,
      },
    });

    return payrollAddons;
  }

  async removePayrollAddon(input: { id: string }): Promise<void> {
    const payrollAddon = await this.payrollAddonRepository.findByPk(input.id);

    if (!payrollAddon) {
      throw new AppInputException('Unrecognized payroll Addon!');
    }

    await payrollAddon.destroy();

    await this.snapshotService.removePaybreakdown({
      breakdownId: input.id,
      breakdownType: 'addon',
      payrollId: payrollAddon.payrollId,
    });
  }

  async deletePayrollAddons(payrollId: string): Promise<void> {
    await this.payrollAddonRepository.destroy({
      where: {
        payrollId,
      },
    });
  }

  async copyPayrollAddons(params: {
    fromPayrollId: string;
    toPayrollId: string;
  }): Promise<PayrollSnapshot | undefined> {
    const fromPayroll = await this.payrollRepository.findByPk(
      params.fromPayrollId,
    );
    const toPayroll = await this.payrollRepository.findByPk(params.toPayrollId);

    if (!fromPayroll) {
      throw new AppInputException('Unrecognized FromPayroll!');
    }

    if (!toPayroll) {
      throw new AppInputException('Unrecognized ToPayroll!');
    }

    if (fromPayroll.payrollProfileId != toPayroll.payrollProfileId) {
      throw new AppInputException(
        'Both payroll must belong to the same organization!!!',
      );
    }

    if (toPayroll.executed) {
      throw new AppInputException('Destination payroll already executed!!!');
    }

    if (toPayroll.status !== PAYROLL_STATUS.DRAFT) {
      throw new AppInputException(
        'Destination payroll must be in draft status!!!',
      );
    }

    const addons = await this.listPayrollAddons({
      payrollId: params.fromPayrollId,
    });

    const newAddons: PayrollAddonModel[] = [];

    for (const addon of addons) {
      newAddons.push(
        await this.payrollAddonRepository.create({
          description: addon.description,
          amount: addon.amount,
          userId: addon.userId,
          payrollId: toPayroll.id,
        }),
      );
    }

    // TODO: ensure to recompute the payroll
    this.eventEmitter.emit('payroll.recalculate', {
      payrollId: toPayroll.id,
    });

    return toPayroll.snapshot?.payrollSnapshot;
  }

  async generateSalaryItems(params: {
    payrollProfileId: string;
    monthlySalary: number;
  }): Promise<PayBreakdownSnapshot[]> {
    const salaryItems = await this.payrollItemRepository.findAll({
      where: {
        payrollProfileId: params.payrollProfileId,
      },
    });

    const paybreakdowns: PayBreakdownSnapshot[] = [];

    for (const salaryItem of salaryItems) {
      paybreakdowns.push(
        this.computeItem({
          item: salaryItem,
          monthlySalary: params.monthlySalary,
        }),
      );
    }

    return paybreakdowns;
  }

  async generateSalaryAddons(params: {
    payrollId: string;
    userId: string;
    monthlySalary: number;
  }): Promise<{
    total: number;
    addons: PayBreakdownSnapshot[];
  }> {
    const salaryAddons = await this.payrollAddonRepository.findAll({
      where: {
        payrollId: params.payrollId,
        [Op.or]: [
          {
            userId: null,
          },
          {
            userId: params.userId,
          },
        ],
      },
    });

    let total = 0;
    const paybreakdowns: PayBreakdownSnapshot[] = [];

    for (const salaryAddon of salaryAddons) {
      total += Number(salaryAddon.amount);
      paybreakdowns.push(this.computeAddon(salaryAddon));
    }

    return {
      total,
      addons: paybreakdowns,
    };
  }

  generateTaxExemptions(params: { exemptions: number[] }): {
    total: number;
    exemptions: PayBreakdownSnapshot[];
  } {
    const payBreakdowns: PayBreakdownSnapshot[] = [];
    let total = 0;
    const taxExemptionItemId = 'c85c63f2-1cf0-4aad-833b-968f1cd792fb';

    for (let i = 0; i < params.exemptions.length; i++) {
      const exemption = params.exemptions[i];
      const exemptionDescription = EXEMPTION_TAX_DESCRIPTION[i];

      if (!exemption || !exemptionDescription) continue;

      if (exemption > 0) {
        total -= exemption;
        payBreakdowns.push({
          id: `${taxExemptionItemId}${i}`,
          itemId: `${taxExemptionItemId}${i}`,
          amount: -exemption,
          description: exemptionDescription,
          name: 'tax exemption',
        });
      }
    }

    return {
      exemptions: payBreakdowns,
      total,
    };
  }

  generateTax(params: {
    grossYearlySalary: number;
    choiceVector: number[];
  }): PayBreakdownSnapshot {
    const tax = new PayrollUtil().computeAnualTaxPerMonth(
      params.grossYearlySalary,
      params.choiceVector,
    );

    const taxItemId = '78995b20-34a7-4ce7-9923-dfacf43a905a';

    return {
      id: taxItemId,
      itemId: taxItemId,
      amount: -tax,
      description: TAX_DESCRIPTION,
      name: 'tax',
    };
  }

  computeItem(params: {
    item: PayrollItemModel;
    monthlySalary: number;
  }): PayBreakdownSnapshot {
    return {
      id: params.item.id,
      amount:
        0.01 * (Number(params.item.percentage) * Number(params.monthlySalary)),
      description: params.item.name.toString(),
      name: 'salary item',
      itemId: params.item.id,
    };
  }

  computeAddon(addon: PayrollAddonModel): PayBreakdownSnapshot {
    return {
      id: addon.id,
      amount: Number(addon.amount),
      description: addon.description.toString(),
      name: 'salary addon',
      itemId: addon.id,
    };
  }
}
