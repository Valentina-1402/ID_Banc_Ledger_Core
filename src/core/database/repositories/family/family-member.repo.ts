import { Tables } from 'src/core/constants/tables';
import FamilyMemberModel from '../../models/family-member.model';
import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import { FamilyMemberJoinQueryBuilder } from '../joins/family-member.builder';

export class FamilyMemberRepository extends ModelRepository<FamilyMemberModel> {
  constructor() {
    super(
      FamilyMemberModel.name,
      FamilyMemberModel.tableName ?? Tables.FAMILY_MEMBER,
    );
    this.initFields(FamilyMemberModel);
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
  ): FamilyMemberJoinQueryBuilder<FamilyMemberModel> {
    const queryBuilder = new FamilyMemberJoinQueryBuilder<FamilyMemberModel>(
      FamilyMemberModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
