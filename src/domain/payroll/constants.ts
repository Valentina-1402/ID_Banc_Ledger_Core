export const TAX_TABLE: number[] = [
  300000, 300000, 500000, 500000, 1600000, 3200000,
];

export const PENSION_DESCRIPTION = 'Pension (8% of gross income)';

export const NHIS_DESCRIPTION =
  'National Health Insurance Scheme (5% of gross income)';

export const NHF_DESCRIPTION = 'National Housing Fund (2.5% of gross income)';

export const TAX_DESCRIPTION = 'Tax deduction';

export const TAX_TABLE_PERCENTS: number[] = [
  0.07, 0.11, 0.15, 0.19, 0.21, 0.24,
];

export const EXEMPTION_TAX: number[] = [0.08, 0.025, 0.05];

export const EXEMPTION_TAX_DESCRIPTION: string[] = [
  PENSION_DESCRIPTION,
  NHF_DESCRIPTION,
  NHIS_DESCRIPTION,
] as string[];

export const CONSOLIDATED_RELIEF_ALLOWANCE = 200000;
