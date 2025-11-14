import { PAYROLL_STATUS } from 'src/core/types/enums/payroll.enums';
import { PayBreakdownSnapshot } from 'src/core/types/models/payroll.representation';

export type PayrollAddonSnapshot = {
  id: string;
  description: string;
  amount: number;
  userId?: string;
};

export type PayrollItemSnapshot = {
  id: string;
  name: string;
  percentage: number;
};

export type PayrollProfileSnapshot = {
  id: string;
  organizationWalletId: string;
  organizationTaxWalletId: string;
  organizationPensionWalletId: string;
  organizationHealthInsuranceWalletId: string;
  organizationId: string;
  enabled: boolean;
  enabledPension: boolean;
  enabledNhis: boolean;
  enabledNhf: boolean;
  enabledTax: boolean;
};

export type PayrollParameterSnapshot = {
  enabled: boolean;
  amount: number;
};

export type PayrollBeneficiarySnapshot = {
  id: string;
  userId: string;
  internalWalletId: string;
  userInfo: {
    id: string;
    firstName?: string;
    middleName?: string;
    lastName?: string;
    phoneNumber: string;
    emailAddress: string;
  };
  pension?: PayrollParameterSnapshot;
  nhis?: PayrollParameterSnapshot;
  nhf?: PayrollParameterSnapshot;
  tax?: PayrollParameterSnapshot;
  monthlySalary: number;
  bankId: string;
  employeeId?: string;
  accountName: string;
  accountNumber: string;
  // enabledPension: boolean;
  // enabledNhis: boolean;
  // enabledNhf: boolean;
  // enabledTax: boolean;
  isActive: boolean;
  createdAt: string;
};

export type PayslipSnapshot = {
  id: string;
  payBreakdowns: PayBreakdownSnapshot[];
  payrollBeneficiary: PayrollBeneficiarySnapshot;
  grossPay: number;
  netPay: number;
  externalDisbursement: boolean;
  internalDisbursement: boolean;
  internalDisbursementTransactionId?: string;
  externalDisbursementTransactionId?: string;
  shouldBePaid: boolean;
  createdAt: string;
};

export type PayrollSnapshot = {
  id: string;
  payslips: PayslipSnapshot[];
  payrollProfile: PayrollProfileSnapshot;
  executed: boolean;
  payrollYear: number;
  payrollMonth: number;
  employeeCount: number;
  totalGrossSalary: number;
  totalNetSalary: number;
  taxPaid: boolean;
  pensionPaid: boolean;
  healthInsurancePaid: boolean;
  status: PAYROLL_STATUS;
  executedAt?: string;
  createdAt: string;
};

export type WorkingSnapshot = {
  payrollSnapshot: PayrollSnapshot;
  payslipMap: Record<
    string,
    {
      position: number;
    }
  >;
};

export type PayBreakdownType = 'item' | 'addon' | 'tax' | 'exemption';

// {
//   executedAt: payroll.executedAt?.toString(),
//   id: payroll.id,
//   totalGrossSalary: payroll.totalGrossSalary,
//   totalNetSalary: payroll.totalNetSalary,
//   employeeCount: payroll.employeeCount,
//   payrollMonth: payroll.payrollMonth,
//   payrollYear: payroll.payrollYear,
//   executed: payroll.executed,
//   payslips,
//   status: payroll.status,
//   pensionPaid: payroll.pensionPaid,
//   taxPaid: payroll.taxPaid,
//   healthInsurancePaid: payroll.healthInsurancePaid,
//   createdAt: payroll.createdAt.toString(),
//   updatedAt: payroll.updatedAt?.toString(),
// }
