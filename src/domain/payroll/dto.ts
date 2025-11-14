import { ApiProperty } from '@nestjs/swagger';
// import { PayrollSnapshot } from './snapshot/types';
import { PAYROLL_STATUS } from 'src/core/types/enums/payroll.enums';
// import { PayBreakdownSnapshot } from 'src/core/types/models/payroll.representation';

export class PayBreakdownSnapshotDto {
  @ApiProperty({ description: 'Unique identifier for the payroll addon' })
  id: string;

  @ApiProperty({ description: 'Unique identifier for the payroll addon' })
  name: string;

  @ApiProperty({ description: 'Unique identifier for the payroll addon' })
  description: string;

  @ApiProperty({
    description: 'Unique identifier for the payroll addon',
    type: Number,
  })
  amount: number;

  @ApiProperty({
    description: 'Unique identifier for the payroll addon',
    required: false,
  })
  itemId?: string;
}
export class PayrollAddonSnapshotDto {
  @ApiProperty({ description: 'Unique identifier for the payroll addon' })
  id: string;

  @ApiProperty({ description: 'Description of the payroll addon' })
  description: string;

  @ApiProperty({ description: 'Amount of the payroll addon', type: Number })
  amount: number;

  @ApiProperty({
    description: 'User ID associated with the addon',
    required: false,
  })
  userId?: string;
}

export class PayrollItemSnapshotDto {
  @ApiProperty({ description: 'Unique identifier for the payroll item' })
  id: string;

  @ApiProperty({ description: 'Name of the payroll item' })
  name: string;

  @ApiProperty({
    description: 'Percentage associated with the payroll item',
    type: Number,
  })
  percentage: number;
}

export class PayrollProfileSnapshotDto {
  @ApiProperty({ description: 'Unique identifier for the payroll Profile' })
  id: string;

  @ApiProperty({ description: 'Organization wallet ID' })
  organizationWalletId: string;

  @ApiProperty({ description: 'Organization tax wallet ID' })
  organizationTaxWalletId: string;

  @ApiProperty({ description: 'Organization pension wallet ID' })
  organizationPensionWalletId: string;

  @ApiProperty({ description: 'Organization health insurance wallet ID' })
  organizationHealthInsuranceWalletId: string;

  @ApiProperty({ description: 'Organization ID' })
  organizationId: string;

  @ApiProperty({ description: 'Is the payroll Profile enabled?' })
  enabled: boolean;

  @ApiProperty({ description: 'Is pension enabled?' })
  enabledPension: boolean;

  @ApiProperty({ description: 'Is NHIS enabled?' })
  enabledNhis: boolean;

  @ApiProperty({ description: 'Is NHF enabled?' })
  enabledNhf: boolean;

  @ApiProperty({ description: 'Is tax enabled?' })
  enabledTax: boolean;
}

export class PayrollParameterSnapshotDto {
  @ApiProperty({ description: 'Is this parameter enabled?' })
  enabled: boolean;

  @ApiProperty({
    description: 'Amount for this payroll parameter',
    type: Number,
  })
  amount: number;
}

export class PayrollBeneficiarySnapshotDto {
  @ApiProperty({ description: 'Unique identifier for the payroll beneficiary' })
  id: string;

  @ApiProperty({
    description: 'User ID associated with the payroll beneficiary',
  })
  userId: string;

  @ApiProperty({ description: 'Internal wallet ID' })
  internalWalletId: string;

  @ApiProperty({
    description: 'User information',
    type: 'object',
    properties: {
      id: { type: 'string', description: 'User ID' },
      firstName: { type: 'string', description: 'First name', required: [] },
      middleName: {
        type: 'string',
        description: 'Middle name',
        required: [],
      },
      lastName: { type: 'string', description: 'Last name' },
      phoneNumber: { type: 'string', description: 'Phone number' },
      emailAddress: { type: 'string', description: 'Email address' },
    },
  })
  userInfo: {
    id: string;
    firstName?: string;
    middleName?: string;
    lastName?: string;
    phoneNumber: string;
    emailAddress: string;
  };

  @ApiProperty({
    description: 'Pension parameter snapshot',
    type: PayrollParameterSnapshotDto,
    required: false,
  })
  pension?: PayrollParameterSnapshotDto;

  @ApiProperty({
    description: 'NHIS parameter snapshot',
    type: PayrollParameterSnapshotDto,
    required: false,
  })
  nhis?: PayrollParameterSnapshotDto;

  @ApiProperty({
    description: 'NHF parameter snapshot',
    type: PayrollParameterSnapshotDto,
    required: false,
  })
  nhf?: PayrollParameterSnapshotDto;

  @ApiProperty({
    description: 'Tax parameter snapshot',
    type: PayrollParameterSnapshotDto,
    required: false,
  })
  tax?: PayrollParameterSnapshotDto;

  @ApiProperty({
    description: 'Monthly salary of the beneficiary',
    type: Number,
  })
  monthlySalary: number;

  @ApiProperty({ description: 'Bank ID' })
  bankId: string;

  @ApiProperty({ description: 'Employee ID', required: false })
  employeeId?: string;

  @ApiProperty({ description: 'Account name' })
  accountName: string;

  @ApiProperty({ description: 'Account number' })
  accountNumber: string;

  @ApiProperty({ description: 'Is the beneficiary active?' })
  isActive: boolean;

  @ApiProperty({ description: 'Creation timestamp', type: String })
  createdAt: string;
}

export class PayslipSnapshot {
  @ApiProperty({ description: 'Unique identifier for the payslip' })
  id: string;

  @ApiProperty({
    description: 'Array of pay breakdowns',
    type: PayBreakdownSnapshotDto,
  })
  payBreakdowns: PayBreakdownSnapshotDto[];

  @ApiProperty({
    description: 'Payroll beneficiary snapshot',
    type: PayrollBeneficiarySnapshotDto,
  })
  payrollBeneficiary: PayrollBeneficiarySnapshotDto;

  @ApiProperty({ description: 'Gross pay', type: Number })
  grossPay: number;

  @ApiProperty({ description: 'Net pay', type: Number })
  netPay: number;

  @ApiProperty({ description: 'Is this an external disbursement?' })
  externalDisbursement: boolean;

  @ApiProperty({ description: 'Is this an internal disbursement?' })
  internalDisbursement: boolean;

  @ApiProperty({
    description: 'Internal disbursement transaction ID',
    required: false,
  })
  internalDisbursementTransactionId?: string;

  @ApiProperty({
    description: 'External disbursement transaction ID',
    required: false,
  })
  externalDisbursementTransactionId?: string;

  @ApiProperty({ description: 'Should this payslip be paid?' })
  shouldBePaid: boolean;

  @ApiProperty({ description: 'Creation timestamp', type: String })
  createdAt: string;
}

export class PayrollSnapshotDto {
  @ApiProperty({ description: 'Unique identifier for the payroll snapshot' })
  id: string;

  @ApiProperty({ description: 'Array of payslips', type: [PayslipSnapshot] })
  payslips: PayslipSnapshot[];

  @ApiProperty({
    description: 'Payroll Profile snapshot',
    type: PayrollProfileSnapshotDto,
  })
  payrollProfile: PayrollProfileSnapshotDto;

  @ApiProperty({ description: 'Has the payroll been executed?' })
  executed: boolean;

  @ApiProperty({ description: 'Payroll year', type: Number })
  payrollYear: number;

  @ApiProperty({ description: 'Payroll month', type: Number })
  payrollMonth: number;

  @ApiProperty({ description: 'Number of employees', type: Number })
  employeeCount: number;

  @ApiProperty({ description: 'Total gross salary', type: Number })
  totalGrossSalary: number;

  @ApiProperty({ description: 'Total net salary', type: Number })
  totalNetSalary: number;

  @ApiProperty({ description: 'Has the tax been paid?' })
  taxPaid: boolean;

  @ApiProperty({ description: 'Has the pension been paid?' })
  pensionPaid: boolean;

  @ApiProperty({ description: 'Has the health insurance been paid?' })
  healthInsurancePaid: boolean;

  @ApiProperty({ description: 'Payroll status', enum: PAYROLL_STATUS })
  status: PAYROLL_STATUS;

  @ApiProperty({ description: 'Execution timestamp', required: false })
  executedAt?: string;

  @ApiProperty({ description: 'Creation timestamp', type: String })
  createdAt: string;
}

// export type PayBreakdownType = 'item' | 'addon' | 'tax' | 'exemption';

export class UpdatePayrollProfileDto {
  @ApiProperty({ type: String })
  payrollProfileId: string;

  @ApiProperty({ required: false, type: String })
  name?: string;

  @ApiProperty({ required: false, type: String })
  description?: string;

  @ApiProperty({ required: false, type: String })
  appId?: string;

  @ApiProperty({ required: false, type: String })
  chargeProfileId?: string;
}

export class UpdatePayrollProfileResponseDto {}

export class ActivatePayrollParametersDto {
  @ApiProperty({ required: false, type: Boolean })
  pension?: boolean;

  @ApiProperty({ required: false, type: Boolean })
  nhis?: boolean;

  @ApiProperty({ required: false, type: Boolean })
  nhf?: boolean;

  @ApiProperty({ required: false, type: Boolean })
  tax?: boolean;

  @ApiProperty({ required: false, type: String })
  beneficiaryId?: string;

  @ApiProperty({ type: String })
  profileId: string;
}

export class ActivatePayrollParametersResponseDto {}

export class SavePayrollChangesDto {
  @ApiProperty({ type: String })
  payrollId: string;
}

export class SavePayrollChangesResponseDto {}

export class GeneratePayrollDto {
  @ApiProperty({ type: String })
  profileId: string;

  @ApiProperty({ type: Number })
  payrollMonth: number;

  @ApiProperty({ type: Number })
  payrollYear: number;
}

export class GeneratePayrollResonseDto {
  @ApiProperty()
  payroll: PayrollSnapshotDto;
}

export class DeletePayrollDto {
  @ApiProperty({ type: String })
  profileId: string;

  @ApiProperty({ type: String })
  payrollId: string;

  @ApiProperty({ type: String })
  userId: string;
}

export class DeletePayrollResponseDto {}

export class SetPayslipStatusDto {
  @ApiProperty({ type: String })
  id: string;

  @ApiProperty({ type: Boolean })
  shouldBePaid: boolean;
}

export class SetPayslipStatusResonseDto {}

export class UpdatePayrollStatusDto {
  @ApiProperty({ type: String })
  payrollId: string;

  @ApiProperty({ enum: PAYROLL_STATUS })
  status: PAYROLL_STATUS;
}

export class UpdatePayrollStatusResonseDto {}

export class RetryPayslipPaymentDto {
  @ApiProperty({ type: String })
  profileId: string;

  @ApiProperty({ type: String })
  payrollId: string;

  @ApiProperty({ required: true, type: String })
  payslipId?: string;

  @ApiProperty({ type: String })
  userId: string;
}

export class RetryPayslipPaymentResonseDto {}

export class AddPayrollBeneficiaryToProfileDto {
  @ApiProperty({ type: String })
  profileId: string;

  @ApiProperty({ type: String })
  userId: string;

  @ApiProperty({ type: String })
  bankCode: string;

  @ApiProperty({ type: String })
  accountName: string;

  @ApiProperty({ type: String })
  accountNumber: string;

  @ApiProperty({ type: Number })
  monthlySalary: number;

  @ApiProperty({ required: false, type: String })
  employeeId?: string;
}

export class AddPayrollBeneficiaryToProfileResonseDto {
  @ApiProperty({ type: () => PayrollBeneficiarySnapshotDto })
  beneficiary: string;
}

export class UpdatePayrollBeneficiaryDto {
  @ApiProperty({ type: String })
  beneficiaryId: string;

  @ApiProperty({ required: false, type: String })
  bankCode?: string;

  @ApiProperty({ required: false, type: String })
  accountName?: string;

  @ApiProperty({ required: false, type: String })
  accountNumber?: string;

  @ApiProperty({ required: false, type: Number })
  monthlySalary?: number;

  @ApiProperty({ required: false, type: String })
  employeeId?: string;

  @ApiProperty({ required: false, type: String })
  activateBeneficiary?: string;
}

export class UpdatePayrollBeneficiaryResponseDto {}

export class DeletePayrollBeneficiaryDto {
  @ApiProperty({ type: String })
  profileId: string;

  @ApiProperty({ type: String })
  beneficiaryId: string;
}

export class DeletePayrollBeneficiaryResponseDto {}

export class AddPayrollItemDto {
  @ApiProperty({ type: String })
  name: string;

  @ApiProperty({ type: Number })
  percentage: number;

  @ApiProperty({ type: String })
  payrollProfileId: string;
}

export class AddPayrollItemResponseDto {}

export class UpdatePayrollItemDto {
  @ApiProperty({ type: String, required: false })
  name?: string;

  @ApiProperty({ type: Number, required: false })
  percentage?: number;

  @ApiProperty({ type: String, required: false })
  payrollItemId: string;
}

export class UpdatePayrollItemResponseDto {}

export class ListPayrollItemsResponseDto {
  @ApiProperty({ type: () => PayrollItemSnapshotDto, isArray: true })
  items: PayrollItemSnapshotDto[];
}

export class AddPayrollAddonDto {
  @ApiProperty({ type: Number })
  amount: number;

  @ApiProperty({ type: String })
  description: string;

  @ApiProperty({ type: String })
  payrollId: string;

  @ApiProperty({ type: String, required: false })
  userId?: string;
}

export class AddPayrollAddonResponseDto {}

export class CopyPayrollAddonsDto {
  @ApiProperty({ type: String })
  fromPayrollId: string;

  @ApiProperty({ type: String })
  toPayrollId: string;
}

export class CopyPayrollAddonsResponseDto {
  @ApiProperty({ type: () => PayrollSnapshotDto, required: false })
  payroll?: PayrollSnapshotDto;
}


export class PayrollWalletBalancesResponseDto {
  @ApiProperty({ type: String })
  profileWalletBalance: string;

  @ApiProperty({ type: String })
  pensionWalletBalance: string;

  @ApiProperty({ type: String })
  taxWalletBalance: string;

  @ApiProperty({ type: String })
  healthInsuranceWalletBalance: string;
}
