import { APP_REPOSITORIES } from 'src/core/constants';
import { PayrollAddonRepository } from './payroll-addon.repo';
import { PayrollBeneficiaryRepository } from './payroll-beneficiary.repo';
import { PayrollItemRepository } from './payroll-item.repo';
import { PayrollProfileRepository } from './payroll-profile.repo';
import { PayrollSlipRepository } from './payroll-slip.repo';
import { PayrollRepository } from './payroll.repo';

export const PayrollProviders = [
  {
    provide: APP_REPOSITORIES.PAYROLL,
    useFactory: () => {
      return new PayrollRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.PAYROLL_SLIP,
    useFactory: () => {
      return new PayrollSlipRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.PAYROLL_PROFILE,
    useFactory: () => {
      return new PayrollProfileRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.PAYROLL_ITEM,
    useFactory: () => {
      return new PayrollItemRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.PAYROLL_ADDON,
    useFactory: () => {
      return new PayrollAddonRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.PAYROLL_BENEFICIARY,
    useFactory: () => {
      return new PayrollBeneficiaryRepository();
    },
  },
];
