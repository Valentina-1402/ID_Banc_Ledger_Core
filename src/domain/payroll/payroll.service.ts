import { Inject, Injectable } from '@nestjs/common';
import { AppInputException } from 'src/core/exceptions';
import { PayrollUtil } from './util';
import PayrollModel from 'src/core/database/models/payroll.model';
import {
  PayrollBeneficiarySnapshot,
  PayrollProfileSnapshot,
  PayrollSnapshot,
  PayslipSnapshot,
} from './snapshot/types';
import PayrollBeneficiaryModel from 'src/core/database/models/payroll-beneficiary.model';
import { APP_REPOSITORIES } from 'src/core/constants';
import { PayrollSlipRepository } from 'src/core/database/repositories/payroll/payroll-slip.repo';
import { PayrollRepository } from 'src/core/database/repositories/payroll/payroll.repo';
import { TAX_DESCRIPTION, EXEMPTION_TAX_DESCRIPTION } from './constants';
import PayrollProfileModel from 'src/core/database/models/payroll-profile.model';
import PayrollSlipModel from 'src/core/database/models/payroll-slip.model';
import { PayBreakdownSnapshot } from 'src/core/types/models/payroll.representation';
import { BeneficiaryService } from './beneficiary/beneficiary.service';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { ItemAddonService } from './item-addon/item-addon.service';
import { PayrollProfileRepository } from 'src/core/database/repositories/payroll/payroll-profile.repo';
import { PAYROLL_STATUS } from 'src/core/types/enums/payroll.enums';
import { SnapshotService } from './snapshot/snapshot.service';
import UserModel from 'src/core/database/models/user.model';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import { Op } from 'sequelize';
import { OrganizationService } from '../organization/organization.service';
import { WalletService } from '../wallet/wallet.service';
import { SvixIntegrationEventBusService } from '../notification/event/svix/svix-integration-event-bus.service';
import { PayrollExecutedEvent } from 'src/core/events/payroll-executed.event';
import { Queue } from 'bull';
import { InjectQueue } from '@nestjs/bull';
import { OrganizationMemberService } from '../organization/members/organization-members.service';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { StringUtil } from 'src/core/utils/string-util';
import {
  HttpFullQuery,
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { IposPriceProfileRepository } from 'src/core/database/repositories/ipos-price-profile.repo';
import { IPOS_CHARGE_PROFILE_TYPE } from 'src/core/types/enums/pos.enums';
import WalletTransactionModel from 'src/core/database/models/wallet-transaction.model';
import { WalletTransactionService } from '../wallet/wallet-transaction/wallet-transaction.service';

@Injectable()
export class PayrollService {
  constructor(
    @Inject(APP_REPOSITORIES.PAYROLL_SLIP)
    private readonly payrollSlipRepository: PayrollSlipRepository,
    @Inject(APP_REPOSITORIES.PAYROLL_PROFILE)
    private readonly payrollProfileRepository: PayrollProfileRepository,
    @Inject(APP_REPOSITORIES.PAYROLL)
    private readonly payrollRepository: PayrollRepository,
    private readonly beneficiaryService: BeneficiaryService,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepo: UserRepository,
    @Inject(APP_REPOSITORIES.IPOS_PRICE_PROFILE)
    private readonly iPriceProfileRepo: IposPriceProfileRepository,
    private readonly payrollItemAddonService: ItemAddonService,
    private readonly payrollSnapshotService: SnapshotService,
    private readonly organizationService: OrganizationService,
    private readonly organizationMembershipService: OrganizationMemberService,
    private readonly walletService: WalletService,
    private readonly walletTxService: WalletTransactionService,
    private eventEmitter: EventEmitter2,
    private readonly svixEventBusServcie: SvixIntegrationEventBusService,
    @InjectQueue('payroll-queue') private readonly payrollQueue: Queue,
  ) {}
  async createPayrollProfile(organizationInfo: {
    name: string;
    description?: string;
    appId?: string;
    chargeProfileId: string;
    organizationId: string;
    // organizationWalletId: string;
  }): Promise<{
    profileId: string;
    apiKey: string;
  }> {
    const organization = await this.organizationService.findById(
      organizationInfo.organizationId,
    );

    if (!organization) {
      throw new AppInputException('Unrecognized Organization!');
    }

    // TODO: validate charge profile here
    await this.validateAndGetPayrollCharge(organizationInfo.chargeProfileId);

    const payrollProfileWallet = await this.walletService.createWallet({
      accountName: `${organization.name} Payroll Profile wallet`,
      organizationId: organizationInfo.organizationId,
      currency: 'NGN',
      ownerId: organization.ownerId ?? '',
    });

    const taxWallet = await this.walletService.createWallet({
      accountName: `${organization.name} Tax wallet`,
      organizationId: organizationInfo.organizationId,
      currency: 'NGN',
      ownerId: organization.ownerId ?? '',
    });

    const pensionWallet = await this.walletService.createWallet({
      accountName: `${organization.name} Pension wallet`,
      organizationId: organizationInfo.organizationId,
      currency: 'NGN',
      ownerId: organization.ownerId ?? '',
    });

    const healthInsuranceWallet = await this.walletService.createWallet({
      accountName: `${organization.name} Health Insurance wallet`,
      organizationId: organizationInfo.organizationId,
      currency: 'NGN',
      ownerId: organization.ownerId ?? '',
    });

    const apiKey = StringUtil.generateAuthApiKey(32);

    const profile = await this.payrollProfileRepository.create({
      organizationId: organization.id,
      organizationWalletId: payrollProfileWallet.walletId,
      organizationTaxWalletId: taxWallet.walletId,
      organizationPensionWalletId: pensionWallet.walletId,
      organizationHealthInsuranceWalletId: healthInsuranceWallet.walletId,
      enabled: true,
      enabledNhf: false,
      enabledNhis: false,
      enabledPension: false,
      enabledTax: false,
      apiKey,
      name: organizationInfo.name,
      description: organizationInfo.description,
      chargeProfileId: organizationInfo.chargeProfileId,
    });

    return {
      profileId: profile.id,
      apiKey,
    };
  }

  async updatePayrollProfile(params: {
    payrollProfileId: string;
    name?: string;
    description?: string;
    appId?: string;
    chargeProfileId?: string;
  }): Promise<void> {
    const profile = await this.payrollProfileRepository.findByPk(
      params.payrollProfileId,
    );

    if (!profile) {
      throw new AppInputException('Invalid payroll profile ID');
    }

    if (params.name) {
      profile.name = params.name;
    }

    if (params.description) {
      profile.description = params.description;
    }

    if (params.appId) {
      profile.appId = params.appId;
    }

    if (params.chargeProfileId) {
      // TODO: validate charge profile here
      profile.chargeProfileId = params.chargeProfileId;
    }

    await profile.save();
  }

  async activatePayrollParameters(param: {
    pension?: boolean;
    nhis?: boolean;
    nhf?: boolean;
    tax?: boolean;
    beneficiaryId?: string;
    profileId: string;
  }): Promise<void> {
    const payrollProfile = await this.payrollProfileRepository.findByPk(
      param.profileId,
    );

    if (!payrollProfile) {
      throw new AppInputException('Unrecognized Payroll profile');
    }

    const beneficiaryId = param.beneficiaryId;

    if (!beneficiaryId) {
      await this.beneficiaryService.updatePayrollParameters({
        profile: payrollProfile,
        data: {
          pension: param.pension,
          nhis: param.nhis,
          nhf: param.nhf,
          tax: param.tax,
        },
      });

      // TODO: update snapshot and recalculate all payroll belonging to this organization payroll again
      console.log('Emitting ', 'payroll.recalculate.all')
      this.eventEmitter.emit('payroll.recalculate.all', {
        profileId: payrollProfile.id,
      });
    } else {
      await this.beneficiaryService.updatePayrollParameters({
        profile: payrollProfile,
        beneficiaryId: param.beneficiaryId,
        data: {
          pension: param.pension,
          nhis: param.nhis,
          nhf: param.nhf,
          tax: param.tax,
        },
      });

      const beneficary = await this.beneficiaryService.getBeneficiaryById(
        param.beneficiaryId ?? '',
      );

      // TODO: update snapshot and recalculate all payroll belonging to this organization payroll again
      console.log('Emitting ', 'payslip.recalculate')
      this.eventEmitter.emit('payslip.recalculate', {
        payrollProfile: payrollProfile,
        payrollBeneficiary: beneficary,
      });
    }
  }

  async savePayrollChanges(params: {
    payrollId: string;
  }): Promise<PayrollModel> {
    const payroll = await this.payrollRepository.findByPk(params.payrollId);

    if (!payroll) {
      throw new AppInputException('Invalid payroll ID');
    }

    const snapshot = payroll.snapshot;

    if (!snapshot) {
      throw new AppInputException('Unable to save payroll, snapshot empty');
    }

    const payslips = await this.payrollSlipRepository.findAll({
      where: {
        payrollId: payroll.id,
      },
    });

    const payslipMap = new Map<string, PayrollSlipModel>();

    for (const ps of payslips) {
      payslipMap.set(ps.id, ps);
    }

    const payrollSnapshot = snapshot.payrollSnapshot;
    payroll.totalGrossSalary = payrollSnapshot.totalGrossSalary;
    payroll.totalNetSalary = payrollSnapshot.totalNetSalary;
    await payroll.save();

    for (const payslipSnapshot of payrollSnapshot.payslips) {
      const ps = payslipMap.get(payslipSnapshot.id);

      if (ps) {
        ps.netPay = payslipSnapshot.netPay;
        ps.shouldBePaid = payslipSnapshot.shouldBePaid;
        ps.payBreakdowns = payslipSnapshot.payBreakdowns;

        await ps.save();
      }
    }

    return payroll;
  }

  async generatePayroll(params: {
    profileId: string;
    payrollMonth: number;
    payrollYear: number;
  }): Promise<PayrollSnapshot> {
    const payrollProfile = await this.payrollProfileRepository.findByPk(
      params.profileId,
    );

    if (!payrollProfile) {
      throw new AppInputException('Unrecognized Payroll profile!');
    }

    const payroll = await this.payrollRepository.create({
      payrollMonth: params.payrollMonth,
      payrollYear: params.payrollYear,
      payrollProfileId: payrollProfile.id,
      employeeCount: 0,
      totalGrossSalary: 0,
      totalNetSalary: 0,
      executed: false,
      taxPaid: false,
      pensionPaid: false,
      healthInsurancePaid: false,
      status: PAYROLL_STATUS.DRAFT,
    });

    const payrollSummary = await this.generatePayrollSummary(payroll);

    payroll.employeeCount = payrollSummary.employeeCount;
    payroll.totalGrossSalary = payrollSummary.totalGrossSalary;
    payroll.totalNetSalary = payrollSummary.totalNetSalary;

    const payrollSnapshot = this.payrollToSnapshot({
      payroll,
      payslips: payrollSummary.payslips,
      profile: payrollProfile,
    });

    payroll.snapshot = {
      payrollSnapshot: payrollSnapshot,
      payslipMap: payrollSummary.payslipMap,
    };

    await payroll.save();

    return payrollSnapshot;
  }

  async regeneratePayroll(params: {
    payrollId?: string;
    payroll?: PayrollModel;
  }): Promise<PayrollSnapshot> {
    if (!params.payroll && !params.payrollId) {
      throw new AppInputException('one of payroll or payrollId is required');
    }

    let payroll: PayrollModel | null | undefined;

    if (params.payroll) {
      payroll = params.payroll;
    } else {
      payroll = await this.payrollRepository.findByPk(params.payrollId);
    }

    if (!payroll) {
      throw new AppInputException('Invalid Payroll!');
    }

    if (payroll.executed) {
      throw new AppInputException(
        'Payroll already executed and cannot be regenerated',
      );
    }

    const payrollProfile = await this.payrollProfileRepository.findByPk(
      payroll.payrollProfileId,
    );

    if (!payrollProfile) {
      throw new AppInputException('Invalid payroll profile');
    }

    const payrollSummary = await this.regeneratePayrollSummary(payroll);

    payroll.employeeCount = payrollSummary.employeeCount;
    payroll.totalGrossSalary = payrollSummary.totalGrossSalary;
    payroll.totalNetSalary = payrollSummary.totalNetSalary;

    const payrollSnapshot = this.payrollToSnapshot({
      payroll,
      payslips: payrollSummary.payslips,
      profile: payrollProfile,
    });

    payroll.snapshot = {
      payrollSnapshot: payrollSnapshot,
      payslipMap: payrollSummary.payslipMap,
    };

    payroll.changed('snapshot', true);
    await payroll.save();

    return payrollSnapshot;
  }

  async listAllPayroll(params: {
    query: PaginationQueryDto;
    payrollProfileId?: string;
  }) {
    const queryInput = HttpResourceQuery.extractQuery(params.query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      payrollProfileId: params.payrollProfileId,
      deletedAt: null,
    });

    console.log(mergedInput.filterWithJoin?.joins);
    const resp = await this.listPayrolls({
      queryInput: mergedInput,
    });
 
    return resp;
  }

  async getPayrollById(input: { id: string }): Promise<PayrollSnapshot> {
    const payroll = await this.payrollRepository.findByPk(input.id);

    if (!payroll) throw new AppInputException('Payroll not found!');
    if (!payroll.snapshot)
      throw new AppInputException('Payroll snapshot missing!');

    return payroll.snapshot.payrollSnapshot;
  }

  async getPayslipById(params: { id: string }): Promise<PayslipSnapshot> {
    const payslip = await this.payrollSlipRepository.findByPk(params.id);

    if (!payslip) throw new AppInputException('Payslip not found!');

    const payroll = await this.payrollRepository.findByPk(payslip.payrollId);

    if (!payroll || !payroll.snapshot) {
      throw new AppInputException('Invalid Payroll snapshot');
    }

    const payslipSnapshot = this.payrollSnapshotService.getPayslipById(
      payslip.id,
      payroll,
    );

    return payslipSnapshot;
  }

  async setPayslipStatus(params: {
    id: string;
    shouldBePaid: boolean;
  }): Promise<PayrollSlipModel> {
    const payslip = await this.payrollSlipRepository.findByPk(params.id);

    if (!payslip) throw new AppInputException('Payslip not found!');

    payslip.shouldBePaid = params.shouldBePaid;

    await payslip.save();

    await this.payrollSnapshotService.setPayslipStatus(
      payslip,
      params.shouldBePaid,
    );

    return payslip;
  }

  async executePayroll(params: { payrollId: string }): Promise<void> {
    const payroll = await this.payrollRepository.findByPk(params.payrollId);

    if (!payroll) throw new AppInputException('Payroll not found!');

    if (payroll.executed) {
      throw new AppInputException('Payroll already executed!');
    }

    if (payroll.status !== PAYROLL_STATUS.APPROVED) {
      throw new AppInputException('Payroll not approved for execution!');
    }

    const workingSnapshot = payroll.snapshot;

    if (!workingSnapshot) {
      throw new AppInputException('Invalid Payroll Snapshot');
    }

    const profile = await this.payrollProfileRepository.findByPk(
      payroll.payrollProfileId,
    );

    if (!profile) {
      throw new AppInputException('Invalid payroll profile');
    }

    const organization = await this.organizationService.findById(
      profile.organizationId,
    );

    if (!organization) {
      throw new AppInputException('Invalid payroll organization');
    }

    // Aggregate payroll charges
    const chargeProfile = await this.validateAndGetPayrollCharge(
      profile.chargeProfileId ?? '',
    );
    let numberOfSelectedEmployees = 0;

    for (const p of workingSnapshot.payrollSnapshot.payslips) {
      if (p.shouldBePaid) {
        numberOfSelectedEmployees += 1;
      }
    }

    const payrollCharges =
      chargeProfile.flatFee +
      chargeProfile.chargePerEmployee * numberOfSelectedEmployees;

    const fromAccount = await this.walletService.getUserAccountByWalletId(
      profile.organizationWalletId,
    );
    // const toAccount = await this.walletService.getUserAccountByWalletId(profile.)

    // TODO: provide schoolable account number to be used as revenue wallet
    const schoolableRevenueAccount = await this.walletService.getUserAccountByTag('schoolable-payroll-revenue')
    if(!schoolableRevenueAccount) {
      throw new AppInputException('Schoolable revenue account not found')
    }

    await this.walletService.walletToWalletTransfer({
      toAccountNumber: schoolableRevenueAccount.accountNumber, 
      fromAccountNumber: fromAccount.accountNumber,
      amount: payrollCharges,
      memo: `Payroll Revenue Payment`,
      ownerId: fromAccount.ownerId,
      organizationId: profile.organizationId,
    });

    await this.payrollSnapshotService.updatePayrollExecutionParam({
      payroll,
    });

    // TODO: Schedule this in a queue
    this.payrollQueue.add('payroll-execute', {
      workingSnapshot,
      organizationWallet: fromAccount,
    });

    await this.svixEventBusServcie.publish(
      new PayrollExecutedEvent({
        id: payroll.id,
        amount: payroll.totalNetSalary,
        employeesCount: payroll.employeeCount,
        month: payroll.payrollMonth,
        organization: {
          bankPartnerId: '',
          category: '',
          id: profile.organizationId,
          name: organization.name,
          ownerEmail: '',
          ownerPhoneNumber: '',
          type: '',
        },
        year: payroll.payrollYear,
      }),
    );

    // this.payrollQueue.add('payroll-execute', {
    //   workingSnapshot: 'Test',
    //   organizationWallet: {},
    // });
  }

  async updatePayrollStatus(params: {
    payrollId: string;
    status: PAYROLL_STATUS;
  }): Promise<PayrollSnapshot> {
    const payroll = await this.payrollRepository.findByPk(params.payrollId);

    if (!payroll) {
      throw new AppInputException('Invalid Payroll!');
    }

    if (payroll.executed) {
      throw new AppInputException('Payroll Already Executed!');
    }

    const snapshot = await this.payrollSnapshotService.updatePayrollStatus({
      payroll,
      status: params.status,
    });

    return snapshot;
  }

  async executePayrollTaxAndDeductions(params: {
    payrollId: string;
    tax: boolean;
    pension: boolean;
    healthInsurance: boolean;
  }): Promise<PayrollSnapshot> {
    const dbPayroll = await this.payrollRepository.findByPk(params.payrollId);

    if (!dbPayroll) {
      throw new AppInputException('Invalid Payroll!!!');
    }

    if (!dbPayroll.executed) {
      throw new AppInputException('Payroll not executed!');
    }

    const workingSnapshot = dbPayroll.snapshot;

    if (!workingSnapshot) {
      throw new AppInputException('Invalid snapshot');
    }

    const { payrollSnapshot: payroll } = workingSnapshot;

    if (payroll.taxPaid && payroll.pensionPaid && payroll.healthInsurancePaid) {
      throw new AppInputException('Tax and deductions already paid!');
    }

    let totalPensionAmount = 0;
    let totalHealthInsuranceAmount = 0;
    let totalTaxAmount = 0;

    for (const payslip of payroll.payslips) {
      for (const paybreakdown of payslip.payBreakdowns) {
        const amount = -1 * paybreakdown.amount;
        if (paybreakdown.description === TAX_DESCRIPTION) {
          totalTaxAmount += amount;
        } else if (paybreakdown.description === EXEMPTION_TAX_DESCRIPTION[0]) {
          // Pension
          totalPensionAmount += amount;
        } else if (paybreakdown.description === EXEMPTION_TAX_DESCRIPTION[2]) {
          // NHIS
          totalHealthInsuranceAmount += amount;
        }
      }
    }

    if (params.tax && !payroll.taxPaid) {
      const orgTaxWallet = await this.walletService.getUserAccountByWalletId(
        payroll.payrollProfile.organizationTaxWalletId,
      );
      const orgPayrollWallet =
        await this.walletService.getUserAccountByWalletId(
          payroll.payrollProfile.organizationWalletId,
        );
      await this.walletService.walletToWalletTransfer({
        amount: totalTaxAmount,
        toAccountNumber: orgTaxWallet.accountNumber,
        fromAccountNumber: orgPayrollWallet.accountNumber,
        memo: 'Tax Payment',
        organizationId: payroll.payrollProfile.organizationId,
        ownerId: orgPayrollWallet.ownerId,
      });

      payroll.taxPaid = true;
      dbPayroll.taxPaid = true;
      dbPayroll.snapshot = {
        ...workingSnapshot,
        payrollSnapshot: payroll,
      };

      await this.payrollSnapshotService.savePayroll(dbPayroll);
    }

    if (params.healthInsurance && !payroll.healthInsurancePaid) {
      const orgHealthInsuranceWallet =
        await this.walletService.getUserAccountByWalletId(
          payroll.payrollProfile.organizationHealthInsuranceWalletId,
        );
      const orgPayrollWallet =
        await this.walletService.getUserAccountByWalletId(
          payroll.payrollProfile.organizationWalletId,
        );
      await this.walletService.walletToWalletTransfer({
        amount: totalHealthInsuranceAmount,
        toAccountNumber: orgHealthInsuranceWallet.accountNumber,
        fromAccountNumber: orgPayrollWallet.accountNumber,
        memo: `Health Insurance Payment`,
        organizationId: payroll.payrollProfile.organizationId,
        ownerId: orgPayrollWallet.ownerId,
      });

      payroll.healthInsurancePaid = true;
      dbPayroll.healthInsurancePaid = true;
      dbPayroll.snapshot = {
        ...workingSnapshot,
        payrollSnapshot: payroll,
      };

      await this.payrollSnapshotService.savePayroll(dbPayroll);
    }

    if (params.pension && !payroll.pensionPaid) {
      const orgPensionWallet =
        await this.walletService.getUserAccountByWalletId(
          payroll.payrollProfile.organizationPensionWalletId,
        );
      const orgPayrollWallet =
        await this.walletService.getUserAccountByWalletId(
          payroll.payrollProfile.organizationWalletId,
        );
      await this.walletService.walletToWalletTransfer({
        amount: totalPensionAmount,
        toAccountNumber: orgPensionWallet.accountNumber,
        fromAccountNumber: orgPayrollWallet.accountNumber,
        memo: `Pension Payment`,
        organizationId: payroll.payrollProfile.organizationId,
        ownerId: orgPayrollWallet.ownerId,
      });

      payroll.pensionPaid = true;
      dbPayroll.pensionPaid = true;
      dbPayroll.snapshot = {
        ...workingSnapshot,
        payrollSnapshot: payroll,
      };

      await this.payrollSnapshotService.savePayroll(dbPayroll);
    }

    return payroll;
  }

  async listProfiles(params: {
    query: PaginationQueryDto;
    organizationId?: string;
  }) {
    const queryInput = HttpResourceQuery.extractQuery(params.query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      organizationId: params.organizationId,
    });
    const resp = await this.listPayrollProfiles({
      queryInput: mergedInput,
    });

    return resp;
  }

  async deletePayroll(params: {
    profileId: string;
    payrollId: string;
    userId: string;
  }): Promise<void> {
    const profile = await this.payrollProfileRepository.findByPk(
      params.profileId,
    );

    if (!profile) {
      throw new AppInputException('Invalid profile Id');
    }

    const organizationMembership =
      await this.organizationMembershipService.isOrganizationMember(
        profile.organizationId,
        params.userId,
      );

    if (!organizationMembership) {
      throw new AppInputException('User must be a member of the organization');
    }

    const payroll = await this.payrollRepository.findByPk(params.payrollId);

    if (!payroll) {
      throw new AppInputException('Unrecognized Payroll ID');
    }

    if (payroll.executed) {
      throw new AppInputException(
        "You shouldn't delete an executed payroll!!!",
      );
    }

    await this.payrollSlipRepository.destroy({
      where: {
        payrollId: params.payrollId,
      },
    });

    await this.payrollItemAddonService.deletePayrollAddons(params.payrollId);

    await payroll.destroy();
  }

  async retryPayslipPayment(params: {
    profileId: string;
    payrollId: string;
    payslipId?: string;
    userId: string;
  }): Promise<void> {
    const profile = await this.payrollProfileRepository.findByPk(
      params.profileId,
    );

    if (!profile) {
      throw new AppInputException('Invalid payroll profile ID');
    }

    const isOrganizationMember =
      await this.organizationMembershipService.isOrganizationMember(
        profile.organizationId,
        params.userId,
      );

    if (!isOrganizationMember) {
      throw new AppInputException('User must be a member of the organization');
    }

    const payroll = await this.payrollRepository.findByPk(params.payrollId);

    if (!payroll) {
      throw new AppInputException('Unrecognized Payroll ID');
    }

    if (!payroll.executed) {
      throw new AppInputException('You can only retry an executed payroll');
    }

    const workingSnapshot = payroll.snapshot;

    if (!workingSnapshot) {
      throw new AppInputException('Invalid payroll snapshot');
    }

    // const profile = await this.payrollProfileRepository.findByPk(
    //   payroll.payrollProfileId,
    // );

    // if (!profile) {
    //   throw new AppInputException('Invalid payroll profile');
    // }

    const fromAccount = await this.walletService.getUserAccountByWalletId(
      profile.organizationWalletId,
    );

    if (params.payslipId) {
      this.payrollQueue.add('payslip-retry', {
        workingSnapshot,
        organizationWallet: fromAccount,
        payslipId: params.payrollId,
      });
    } else {
      this.payrollQueue.add('payslip-retry', {
        workingSnapshot,
        organizationWallet: fromAccount,
      });
    }
  }

  async getPayrollWalletBalances(params: { profileId: string }): Promise<{
    profileWalletBalance: string,
    pensionWalletBalance: string;
    taxWalletBalance: string;
    healthInsuranceWalletBalance: string;
  }> {
    const profile = await this.payrollProfileRepository.findByPk(
      params.profileId,
    );

    if (!profile) {
      throw new AppInputException('Invalid payroll profile ID');
    }

    const profileWallet = await this.walletService.getUserAccountByWalletId(
      profile.organizationWalletId,
    );
    const pensionWallet = await this.walletService.getUserAccountByWalletId(
      profile.organizationPensionWalletId,
    );
    const taxWallet = await this.walletService.getUserAccountByWalletId(
      profile.organizationTaxWalletId,
    );
    const healthInsuranceWallet =
      await this.walletService.getUserAccountByWalletId(
        profile.organizationHealthInsuranceWalletId,
      );

    return {
      profileWalletBalance: profileWallet.balance,
      pensionWalletBalance: pensionWallet.balance,
      taxWalletBalance: taxWallet.balance,
      healthInsuranceWalletBalance: healthInsuranceWallet.balance,
    }
  }

  async listPayrollWalletTransactions(params: {
    walletId: string;
    organizationId: string;
    query: PaginationQueryDto;
  }): Promise<PaginatedResponseWithJoins<WalletTransactionModel>> {
    const wallet = await this.walletService.getUserAccountByWalletId(
      params.walletId,
    );

    const queryInput = HttpResourceQuery.extractQuery(params.query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      $or: [
        {
          fromAccountNumber: wallet.accountNumber
        },
        {
          toAccountNumber: wallet.accountNumber
        },
      ],
    });
    const resp = await this.walletTxService.listWalletTransactions({
      queryInput: mergedInput,
    });

    return resp;
   }



  @OnEvent('payroll.recalculate.all')
  async recomputeAllPayrollForOrganization(params: { profileId: string }) {
    console.log('REGENERATING ALL PAYROLL...', params);
    const payrolls = await this.payrollRepository.findAll({
      where: {
        payrollProfileId: params.profileId,
        executed: false,
        status: PAYROLL_STATUS.DRAFT,
      },
    });

    for (const payroll of payrolls) {
      // await this.regeneratePayroll({
      //   payroll,
      // });
      try {
        await this.regeneratePayroll({
          payroll,
        });
      } catch (e) {
        console.log('GError:', e);
        throw e;
      }
    }
  }

  @OnEvent('payroll.recalculate')
  async recomputePayrollForOrganization(params: { payrollId: string }) {
    const payroll = await this.payrollRepository.findOne({
      where: {
        id: params.payrollId,
        executed: false,
        status: PAYROLL_STATUS.DRAFT,
      },
    });

    if (payroll) {
      await this.regeneratePayroll({
        payroll,
      });
    }
  }

  @OnEvent('payslip.recalculate')
  async recomputePayrollForBeneficiary(params: {
    payrollProfile: PayrollProfileModel;
    payrollBeneficiary: PayrollBeneficiaryModel;
  }) {
    console.log('PAYSLIP RECALCULATE CALLED...');
    const payrolls = await this.payrollRepository.findAll({
      where: {
        payrollProfileId: params.payrollProfile.id,
        executed: false,
        status: PAYROLL_STATUS.DRAFT,
      },
    });

    const payrollIds: string[] = [];
    const payrollMap = new Map<string, PayrollModel>();

    for (const payroll of payrolls) {
      payrollIds.push(payroll.id);
      payrollMap.set(payroll.id, payroll);
    }

    const pendingPayslips = await this.payrollSlipRepository.findAll({
      where: {
        payrollId: {
          [Op.in]: payrollIds,
        },
        payrollBeneficiaryId: params.payrollBeneficiary.id,
      },
    });

    for (const payslip of pendingPayslips) {
      const payroll = payrollMap.get(payslip.payrollId);
      // console.log('PAYROLL:', payroll?.id)

      if (payroll) {
        const psSnapshot = await this.regeneratePayslip({
          payroll,
          payrollProfile: params.payrollProfile,
          beneficiary: params.payrollBeneficiary,
        });

        if (!psSnapshot) continue;

        // console.log('NEW PAYSLIP:', psSnapshot.id)

        await this.payrollSnapshotService.updatePayslip({
          payroll,
          payslip,
          payslipSnapshot: psSnapshot,
        });
      }
    }
  }

  private async generatePayslip({
    beneficiary,
    user,
    payroll,
    payrollProfile,
    payslip: existingPayslip,
  }: {
    beneficiary: PayrollBeneficiaryModel;
    user: UserModel;
    payroll: PayrollModel;
    payrollProfile: PayrollProfileModel;
    payslip?: PayrollSlipModel;
  }): Promise<PayslipSnapshot> {
    const payrollParam = this.generatePayrollParams(
      payrollProfile,
      beneficiary,
    );
    let monthlySalary = payrollParam.monthlySalary;
    const monthlySalaryCopy = monthlySalary;
    const grossYearlySalary = payrollParam.grossYearlySalary;
    const exemptions = payrollParam.exemptions;
    const choiceVector = payrollParam.choiceVector;

    let payslip: PayrollSlipModel;

    if (!existingPayslip) {
      payslip = await this.payrollSlipRepository.create({
        payBreakdowns: [],
        grossPay: monthlySalary,
        payrollBeneficiaryId: beneficiary.id,
        payrollId: payroll.id,
        netPay: 0,
        externalDisbursement: false,
        internalDisbursement: false,
        shouldBePaid: true,
      });
    } else {
      payslip = existingPayslip;
      payslip.payBreakdowns = [];
    }

    const payslipSnapshot = this.payslipToSnapshot({
      payslip,
      beneficiary: this.beneficiaryService.toSnapshot({
        payrollBeneficiary: beneficiary,
        payrollProfile: payrollProfile,
        user,
      }),
      paybreakdowns: [],
    });

    // NOTE: Salary items are not subtracted from monthly Salary because they make up the salary
    const pdbList = await this.payrollItemAddonService.generateSalaryItems({
      payrollProfileId: beneficiary.payrollProfileId,
      monthlySalary: monthlySalaryCopy,
    });
    payslipSnapshot.payBreakdowns.push(...pdbList);

    // Add Tax if enabled
    if (payrollProfile.enabledTax && beneficiary.enabledTax) {
      const pbd = this.payrollItemAddonService.generateTax({
        grossYearlySalary,
        choiceVector,
      });
      payslipSnapshot.payBreakdowns.push(pbd);

      monthlySalary += pbd.amount;
    }

    // Generate tax exemptions
    const pbreakdown = this.payrollItemAddonService.generateTaxExemptions({
      exemptions,
    });
    monthlySalary += pbreakdown.total;
    payslipSnapshot.payBreakdowns.push(...pbreakdown.exemptions);

    // Generate addons
    const addons = await this.payrollItemAddonService.generateSalaryAddons({
      monthlySalary: monthlySalaryCopy,
      userId: user.id,
      payrollId: payroll.id,
    });
    monthlySalary += addons.total;
    payslipSnapshot.payBreakdowns.push(...addons.addons);

    payslip.netPay = monthlySalary;
    payslipSnapshot.netPay = monthlySalary;

    await payslip.save();

    return payslipSnapshot;
  }

  private async generatePayrollSummary(payroll: PayrollModel): Promise<{
    employeeCount: number;
    totalGrossSalary: number;
    totalNetSalary: number;
    payslips: PayslipSnapshot[];
    payslipMap: Record<
      string,
      {
        position: number;
      }
    >;
  }> {
    const payrollProfile = await this.payrollProfileRepository.findByPk(
      payroll.payrollProfileId,
    );

    if (!payrollProfile) {
      throw new AppInputException('Unrecognized Payroll profile!');
    }

    const beneficiariesAndUsers =
      await this.beneficiaryService.getActiveBeneficiaries(payrollProfile.id);

    let totalGrossSalary = 0;
    let totalNetSalary = 0;
    const employeeCount = beneficiariesAndUsers.length;
    const payslips: PayslipSnapshot[] = [];
    const payslipMap: Record<
      string,
      {
        position: number;
      }
    > = {};

    for (let i = 0; i < beneficiariesAndUsers.length; i++) {
      const { beneficiary, user } = beneficiariesAndUsers[i];
      const pslip = await this.generatePayslip({
        beneficiary,
        user,
        payroll,
        payrollProfile,
      });

      totalGrossSalary += Number(pslip.grossPay);
      totalNetSalary += Number(pslip.netPay);

      payslips.push(pslip);
      payslipMap[pslip.id] = {
        position: i,
      };
    }

    return {
      totalGrossSalary,
      totalNetSalary,
      employeeCount,
      payslips,
      payslipMap,
    };
  }

  private async regeneratePayrollSummary(payroll: PayrollModel): Promise<{
    employeeCount: number;
    totalGrossSalary: number;
    totalNetSalary: number;
    payslips: PayslipSnapshot[];
    payslipMap: Record<
      string,
      {
        position: number;
      }
    >;
  }> {
    const payrollProfile = await this.payrollProfileRepository.findByPk(
      payroll.payrollProfileId,
    );

    if (!payrollProfile) {
      throw new AppInputException('Unrecognized Payroll profile!');
    }

    const beneficiariesAndUsers =
      await this.beneficiaryService.getActiveBeneficiaries(payrollProfile.id);

    const payslips = await this.payrollSlipRepository.findAll({
      where: {
        payrollId: payroll.id,
      },
    });

    const payslipBeneficiaryMap = new Map<string, PayrollSlipModel>();

    for (const ps of payslips) {
      payslipBeneficiaryMap.set(ps.payrollBeneficiaryId, ps);
    }

    let totalGrossSalary = 0;
    let totalNetSalary = 0;
    const employeeCount = beneficiariesAndUsers.length;
    const payslipSnapshots: PayslipSnapshot[] = [];
    const payslipMap: Record<
      string,
      {
        position: number;
      }
    > = {};

    for (let i = 0; i < beneficiariesAndUsers.length; i++) {
      const { beneficiary, user } = beneficiariesAndUsers[i];
      const payslip = payslipBeneficiaryMap.get(beneficiary.id);
      const pslip = await this.generatePayslip({
        beneficiary,
        user,
        payroll,
        payrollProfile,
        payslip,
      });

      totalGrossSalary += Number(pslip.grossPay);
      totalNetSalary += Number(pslip.netPay);

      payslipSnapshots.push(pslip);
      payslipMap[pslip.id] = {
        position: i,
      };
    }
    console.log('PayslipSnapshots:', payslipMap);

    return {
      totalGrossSalary,
      totalNetSalary,
      employeeCount,
      payslips: payslipSnapshots,
      payslipMap,
    };
  }

  private async regeneratePayslip(params: {
    payroll: PayrollModel;
    beneficiary: PayrollBeneficiaryModel;
    payrollProfile: PayrollProfileModel;
  }): Promise<PayslipSnapshot | undefined> {
    const payslip = await this.payrollSlipRepository.findOne({
      where: {
        payrollId: params.payroll.id,
        payrollBeneficiaryId: params.beneficiary.id,
      },
    });

    if (!payslip) {
      return;
    }

    const user = await this.userRepo.findByPk(params.beneficiary.userId);

    if (!user) {
      return;
    }

    const snapshot = await this.generatePayslip({
      payroll: params.payroll,
      beneficiary: params.beneficiary,
      payrollProfile: params.payrollProfile,
      user,
      payslip,
    });

    return snapshot;
  }

  private payslipToSnapshot(params: {
    payslip: PayrollSlipModel;
    beneficiary: PayrollBeneficiarySnapshot;
    paybreakdowns: PayBreakdownSnapshot[];
  }): PayslipSnapshot {
    return {
      id: params.payslip.id,
      payBreakdowns: params.paybreakdowns,
      payrollBeneficiary: params.beneficiary,
      grossPay: params.payslip.grossPay,
      netPay: params.payslip.netPay,
      externalDisbursement: params.payslip.externalDisbursement,
      internalDisbursement: params.payslip.internalDisbursement,
      internalDisbursementTransactionId:
        params.payslip.internalDisbursementTransactionId,
      externalDisbursementTransactionId:
        params.payslip.externalDisbursementTransactionId,
      shouldBePaid: params.payslip.shouldBePaid,
      createdAt: params.payslip.createdAt,
    };
  }

  private profileToSnapshot(params: {
    profile: PayrollProfileModel;
  }): PayrollProfileSnapshot {
    return {
      id: params.profile.id,
      organizationWalletId: params.profile.organizationWalletId,
      organizationTaxWalletId: params.profile.organizationTaxWalletId,
      organizationPensionWalletId: params.profile.organizationPensionWalletId,
      organizationHealthInsuranceWalletId:
        params.profile.organizationHealthInsuranceWalletId,
      organizationId: params.profile.organizationId,
      enabled: params.profile.enabled,
      enabledPension: params.profile.enabledPension,
      enabledNhis: params.profile.enabledNhis,
      enabledNhf: params.profile.enabledNhf,
      enabledTax: params.profile.enabledTax,
    };
  }

  private payrollToSnapshot(params: {
    payroll: PayrollModel;
    payslips: PayslipSnapshot[];
    profile: PayrollProfileModel;
  }): PayrollSnapshot {
    return {
      id: params.payroll.id,
      payslips: params.payslips,
      payrollProfile: this.profileToSnapshot({
        profile: params.profile,
      }),
      executed: params.payroll.executed,
      payrollYear: params.payroll.payrollYear,
      payrollMonth: params.payroll.payrollMonth,
      employeeCount: params.payroll.employeeCount,
      totalGrossSalary: params.payroll.totalGrossSalary,
      totalNetSalary: params.payroll.totalNetSalary,
      taxPaid: params.payroll.taxPaid,
      pensionPaid: params.payroll.pensionPaid,
      healthInsurancePaid: params.payroll.healthInsurancePaid,
      status: params.payroll.status,
      executedAt: params.payroll.executedAt,
      createdAt: params.payroll.createdAt,
    };
  }

  private generatePayrollParams(
    payrollProfile: PayrollProfileModel,
    beneficiary: PayrollBeneficiaryModel,
  ): {
    exemptions: number[];
    choiceVector: number[];
    monthlySalary: number;
    grossYearlySalary: number;
  } {
    const choiceVector = [];
    choiceVector.push(
      payrollProfile.enabledPension && beneficiary.enabledPension ? 1 : 0,
    );
    choiceVector.push(
      payrollProfile.enabledNhf && beneficiary.enabledNhf ? 1 : 0,
    );
    choiceVector.push(
      payrollProfile.enabledNhis && beneficiary.enabledNhis ? 1 : 0,
    );

    const monthlySalary = Number(beneficiary.monthlySalary);
    const grossYearlySalary = monthlySalary * 12;

    const exemptions = new PayrollUtil().exemptionDeductionPerMonth(
      grossYearlySalary,
      choiceVector,
    );

    return {
      exemptions,
      choiceVector,
      monthlySalary,
      grossYearlySalary,
    };
  }

  private async listPayrolls(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<PayrollModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.payrollRepository
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.payrollRepository
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  private async listPayrollProfiles(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<PayrollProfileModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.payrollProfileRepository
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.payrollProfileRepository
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  private async validateAndGetPayrollCharge(chargeProfileId: string): Promise<{
    flatFee: number;
    chargePerEmployee: number;
  }> {
    const chargeProfilerofile = await this.iPriceProfileRepo.findByPk(
      chargeProfileId,
    );

    if (!chargeProfilerofile) {
      throw new AppInputException('Invalid charge profile Id');
    }

    if (chargeProfilerofile.type !== IPOS_CHARGE_PROFILE_TYPE.PAYROLL) {
      throw new AppInputException('Charge profile must be of type Payroll');
    }

    return {
      flatFee: chargeProfilerofile?.chargeStructure?.flatFee ?? 6000,
      chargePerEmployee:
        chargeProfilerofile?.chargeStructure?.chargePerEmployee ?? 300,
    };
  }
}
