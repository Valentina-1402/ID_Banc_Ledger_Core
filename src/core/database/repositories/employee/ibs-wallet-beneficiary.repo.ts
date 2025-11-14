import { FilterQueryOrder } from 'src/core/types/types';
import { EmployersJoinQueryBuilder } from '../joins/employers.builder';
import { ModelRepository } from '../repository';
import IbsWalletBeneficiaryModel from '../../models/ibs-wallet-beneficiary.model';

export class IbsWalletBeneficiaryRepository extends ModelRepository<IbsWalletBeneficiaryModel> {
  constructor() {
    super(IbsWalletBeneficiaryModel.name, IbsWalletBeneficiaryModel.tableName);
  }

  // query(
  //   input:
  //     | {
  //         order?: FilterQueryOrder;
  //         pageSize?: number;
  //         pageNumber?: number;
  //         filter?: Record<string, unknown>;
  //       }
  //     | undefined,
  // ): EmployersJoinQueryBuilder<EmployeeAppEmployerModel> {
  //   const queryBuilder =
  //     new EmployersJoinQueryBuilder<EmployeeAppEmployerModel>(
  //       EmployeeAppEmployerModel.tableName,
  //     );

  //   return queryBuilder.query(input);
  // }
}
