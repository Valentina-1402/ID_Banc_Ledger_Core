import { ModelRepository } from '../repository';
import PayrollProfileModel from '../../models/payroll-profile.model';
import { PayrollProfileJoinQueryBuilder } from '../joins/payroll-profile.builder';
import { FilterQueryOrder } from 'src/core/types/types';

export class PayrollProfileRepository extends ModelRepository<PayrollProfileModel> {
  constructor() {
    super(PayrollProfileModel.name, PayrollProfileModel.tableName);
    this.initFields(PayrollProfileModel);
  }

  async findByOrganization(
    organizationId: string,
  ): Promise<PayrollProfileModel[]> {
    const payrollRegistries = await this.findAll({
      where: {
        organizationId: organizationId,
      },
    });

    return payrollRegistries;
  }

  query(
    input:
      | {
          order?: FilterQueryOrder;
          pageSize?: number;
          pageNumber?: number;
          filter?: Record<string, unknown>;
        }
      | undefined,
  ): PayrollProfileJoinQueryBuilder<PayrollProfileModel> {
    const queryBuilder =
      new PayrollProfileJoinQueryBuilder<PayrollProfileModel>(
        PayrollProfileModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
