import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import PayrollBeneficiaryModel from 'src/core/database/models/payroll-beneficiary.model';
import { PayrollBeneficiaryRepository } from 'src/core/database/repositories/payroll/payroll-beneficiary.repo';
import { PayrollProfileRepository } from 'src/core/database/repositories/payroll/payroll-profile.repo';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { AppException, AppInputException } from 'src/core/exceptions';
import { OrganizationMemberService } from 'src/domain/organization/members/organization-members.service';
import { PayrollBeneficiarySnapshot } from '../snapshot/types';
import { PayrollSlipRepository } from 'src/core/database/repositories/payroll/payroll-slip.repo';
import { PayrollUtil } from '../util';
import PayrollProfileModel from 'src/core/database/models/payroll-profile.model';
import UserModel from 'src/core/database/models/user.model';
import { Op } from 'sequelize';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import {
  HttpFullQuery,
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';

@Injectable()
export class BeneficiaryService {
  constructor(
    @Inject(APP_REPOSITORIES.PAYROLL_BENEFICIARY)
    private readonly payrollBeneficiaryRepository: PayrollBeneficiaryRepository,
    @Inject(APP_REPOSITORIES.PAYROLL_PROFILE)
    private readonly payrollProfileRepository: PayrollProfileRepository,
    @Inject(APP_REPOSITORIES.PAYROLL_SLIP)
    private readonly payslipRepository: PayrollSlipRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
    private readonly walletService: WalletService,
    private readonly organizationMembershipService: OrganizationMemberService,
  ) {}
  async addBeneficiaryToProfile(beneficiary: {
    profileId: string;
    userId: string;
    bankId: string;
    accountName: string;
    accountNumber: string;
    monthlySalary: number;
    employeeId?: string;
  }): Promise<PayrollBeneficiaryModel> {
    const payrollProfile = await this.payrollProfileRepository.findByPk(
      beneficiary.profileId,
    );

    if (!payrollProfile) {
      throw new AppInputException('Unrecognized payrollProfile!');
    }

    const user = await this.userRepository.findOne({
      where: {
        id: beneficiary.userId,
      },
    });

    if (!user) {
      throw new AppInputException('Unrecognized User!');
    }

    const beneficiaryExist = await this.payrollBeneficiaryRepository.findOne({
      where: {
        userId: beneficiary.userId,
        payrollProfileId: payrollProfile.id,
      },
    });

    if (beneficiaryExist) {
      throw new AppInputException(
        'Beneficiary User already exist for this profile',
      );
    }

    const organizationMembership =
      await this.organizationMembershipService.isOrganizationMember(
        payrollProfile.organizationId,
        beneficiary.userId,
      );

    if (!organizationMembership) {
      throw new AppInputException('User must belong to the given organization');
    }

    const wallet = await this.walletService.createWallet({
      ownerId: user.id,
      accountName: `${beneficiary.accountName} - salary wallet`,
      currency: 'NGN',
      organizationId: payrollProfile.organizationId,
    });

    const newBeneficiary = await this.payrollBeneficiaryRepository.create({
      accountName: beneficiary.accountName,
      accountNumber: beneficiary.accountNumber,
      bankId: beneficiary.bankId,
      enabledNhf: false,
      enabledNhis: false,
      enabledPension: false,
      enabledTax: false,
      isActive: true,
      monthlySalary: beneficiary.monthlySalary,
      userId: user.id,
      employeeId: beneficiary.employeeId,
      payrollProfileId: payrollProfile.id,
      internalWalletId: wallet.walletId,
    });

    return newBeneficiary;
  }

  async updatePayrollBeneficiary(params: {
    beneficiaryId: string;
    bankCode?: string;
    accountName?: string;
    accountNumber?: string;
    monthlySalary?: number;
    employeeId?: string;
    activateBeneficiary?: string;
  }): Promise<PayrollBeneficiarySnapshot> {
    const beneficary = await this.payrollBeneficiaryRepository.findByPk(
      params.beneficiaryId,
    );

    if (!beneficary) {
      throw new AppInputException('Unrecognized Payroll Beneficiary');
    }

    if (params.bankCode) {
      beneficary.bankId = params.bankCode;
    }

    if (params.accountName) {
      beneficary.accountName = params.accountName;
    }

    if (params.accountNumber) {
      beneficary.accountNumber = params.accountNumber;
    }

    if (params.monthlySalary) {
      beneficary.monthlySalary = params.monthlySalary;
    }

    if (params.employeeId) {
      beneficary.employeeId = params.employeeId;
    }

    if (params.activateBeneficiary) {
      if (params.activateBeneficiary.toLowerCase() === 'true') {
        beneficary.isActive = true;
      } else {
        beneficary.isActive = false;
      }
    }

    await beneficary.save();

    const profile = await this.payrollProfileRepository.findByPk(
      beneficary.payrollProfileId,
    );
    const user = await this.userRepository.findByPk(beneficary.userId);

    if (!profile || !user) {
      throw new AppException(
        'Beneficiary user info and / or profile info not found!!!',
      );
    }

    return this.toSnapshot({
      payrollBeneficiary: beneficary,
      payrollProfile: profile,
      user,
    });
  }

  async deletePayrollBeneficiary(params: {
    profileId: string;
    beneficiaryId: string;
  }): Promise<void> {
    const beneficiary = await this.payrollBeneficiaryRepository.findByPk(
      params.beneficiaryId,
    );

    if (!beneficiary) {
      throw new AppInputException('Unrecognised beneficiary');
    }

    const profile = await this.payrollProfileRepository.findByPk(
      params.profileId,
    );

    if (!profile) {
      throw new AppInputException('Invalid payroll profile ID');
    }

    if (beneficiary.payrollProfileId != profile.id) {
      throw new AppInputException(
        'Beneficiary does not belong to given profile ID',
      );
    }

    const payslip = await this.payslipRepository.findOne({
      where: {
        payrollBeneficiaryId: beneficiary.id,
      },
    });

    if (payslip) {
      // throw new AppInputException('Beneficiary already have a payslip!');
      beneficiary.isActive = false;
      await beneficiary.save();
    } else {
      await beneficiary.destroy({
        force: true,
      });
    }
  }

  async getActiveBeneficiaries(profileId: string): Promise<
    {
      beneficiary: PayrollBeneficiaryModel;
      user: UserModel;
    }[]
  > {
    const beneficiaries = await this.payrollBeneficiaryRepository.findAll({
      where: {
        payrollProfileId: profileId,
        isActive: true,
      },
    });

    const userIds: string[] = [];
    const beneficaryMap = new Map<string, PayrollBeneficiaryModel>();

    for (const beneficary of beneficiaries) {
      userIds.push(beneficary.userId);
      beneficaryMap.set(beneficary.userId, beneficary);
    }

    const users = await this.userRepository.findAll({
      where: {
        id: {
          [Op.in]: userIds,
        },
      },
    });

    const usersAndBeneficiaries: {
      beneficiary: PayrollBeneficiaryModel;
      user: UserModel;
    }[] = [];

    for (const user of users) {
      const beneficiary = beneficaryMap.get(user.id);

      if (beneficiary) {
        usersAndBeneficiaries.push({
          beneficiary,
          user,
        });
      }
    }

    return usersAndBeneficiaries;
  }

  async getBeneficiaryById(id: string): Promise<PayrollBeneficiaryModel> {
    const beneficiary = await this.payrollBeneficiaryRepository.findByPk(id);

    if (!beneficiary) {
      throw new AppInputException('continue');
    }

    return beneficiary;
  }

  async updatePayrollParameters(params: {
    beneficiaryId?: string;
    profile: PayrollProfileModel;
    data: {
      pension?: boolean;
      nhis?: boolean;
      nhf?: boolean;
      tax?: boolean;
    };
  }): Promise<void> {
    let enabledNhf = params.profile.enabledNhf;
    let enabledNhis = params.profile.enabledNhis;
    let enabledPension = params.profile.enabledPension;
    let enabledTax = params.profile.enabledTax;

    if (params.data.nhf !== null && params.data.nhf !== undefined) {
      enabledNhf = (/true/i).test(params.data.nhf.toString());
    }

    if (params.data.nhis !== null && params.data.nhis !== undefined) {
      enabledNhis = (/true/i).test(params.data.nhis.toString());
    }

    if (params.data.pension !== null && params.data.pension !== undefined) {
      enabledPension = (/true/i).test(params.data.pension.toString());
    }

    if (params.data.tax !== null && params.data.tax !== undefined) {
      enabledTax = (/true/i).test(params.data.tax.toString());
    }

    if (params.beneficiaryId) {
      console.log({
        enabledNhf,
        enabledNhis,
        enabledPension,
        enabledTax,
      })
      // const beneficiciary = await this.payrollBeneficiaryRepository.findByPk(params.beneficiaryId);
      // if(!beneficiciary) {
      //     throw new AppInputException("Invalid beneficiary Id")
      // }

      await this.payrollBeneficiaryRepository.update(
        {
          enabledNhf,
          enabledNhis,
          enabledPension,
          enabledTax,
        },
        {
          where: {
            id: params.beneficiaryId,
          },
        },
      );
    } else {
      await this.payrollBeneficiaryRepository.update(
        {
          enabledNhf,
          enabledNhis,
          enabledPension,
          enabledTax,
        },
        {
          where: {
            payrollProfileId: params.profile.id,
          },
        },
      );

      params.profile.enabledNhf = enabledNhf;
      params.profile.enabledNhis = enabledNhis;
      params.profile.enabledPension = enabledPension;
      params.profile.enabledTax = enabledTax;

      await params.profile.save();
    }
  }

  async listPayrollBeneficiaries(params: {
    query: PaginationQueryDto;
    payrollProfileId?: string;
  }) {
    const queryInput = HttpResourceQuery.extractQuery(params.query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      payrollProfileId: params.payrollProfileId,
    });
    const resp = await this.listBeneficiaries({
      queryInput: mergedInput,
    });

    return resp;
  }

  toSnapshot(params: {
    payrollBeneficiary: PayrollBeneficiaryModel;
    payrollProfile: PayrollProfileModel;
    user: UserModel;
  }): PayrollBeneficiarySnapshot {
    const choiceVector = [0, 0, 0];

    if (
      params.payrollProfile.enabledPension &&
      params.payrollBeneficiary.enabledPension
    )
      choiceVector[0] = 1;

    if (
      params.payrollProfile.enabledPension &&
      params.payrollBeneficiary.enabledNhf
    )
      choiceVector[1] = 1;

    if (
      params.payrollProfile?.enabledPension &&
      params.payrollBeneficiary.enabledNhis
    )
      choiceVector[2] = 1;

    const exemptions = new PayrollUtil().computePayrollParameterValues(
      params.payrollBeneficiary.monthlySalary * 12,
    );

    return {
      id: params.payrollBeneficiary.id,
      accountName: params.payrollBeneficiary.accountName,
      bankId: params.payrollBeneficiary.bankId,
      accountNumber: params.payrollBeneficiary.accountNumber,
      monthlySalary: params.payrollBeneficiary.monthlySalary,
      userId: params.payrollBeneficiary.userId,
      internalWalletId: params.payrollBeneficiary.internalWalletId,
      userInfo: {
        id: params.user.id,
        firstName: params.user.firstName,
        middleName: params.user.middleName,
        lastName: params.user.lastName,
        phoneNumber: params.user.phoneNumber ?? '',
        emailAddress: params.user.emailAddress ?? '',
      },
      employeeId: params.payrollBeneficiary.employeeId,
      pension: {
        enabled: params.payrollBeneficiary.enabledPension,
        amount: exemptions[0] ?? 0,
      },
      nhf: {
        enabled: params.payrollBeneficiary.enabledNhf,
        amount: exemptions[1] ?? 0,
      },
      nhis: {
        enabled: params.payrollBeneficiary.enabledNhis,
        amount: exemptions[2] ?? 0,
      },
      tax: {
        enabled: params.payrollBeneficiary.enabledTax,
        amount: new PayrollUtil().computeAnualTaxPerMonth(
          params.payrollBeneficiary.monthlySalary * 12,
          choiceVector,
        ),
      },
      createdAt: params.payrollBeneficiary.createdAt.toString(),
      isActive: params.payrollBeneficiary.isActive,
    };
  }

  private async listBeneficiaries(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<PayrollBeneficiaryModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.payrollBeneficiaryRepository
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.payrollBeneficiaryRepository
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }
}
