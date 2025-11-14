import { PaginatedQueryBuilder } from 'src/core/utils/paginator/builder';
import {
  FilterQueryOrder,
  PaginatedResponseWithJoins,
} from 'src/core/types/types';
import { fetchJoinData } from 'src/core/utils/paginator/query-paginator-join';
import { JoinFilter } from 'src/core/utils/paginator/query-dto';

export class PayrollBeneficiaryJoinQueryBuilder<M> {
  queryBuilder: PaginatedQueryBuilder;
  mainTableName: string;

  constructor(tableName: string) {
    this.queryBuilder = new PaginatedQueryBuilder();
    this.mainTableName = tableName;
  }
  joinProfile(joinFilter: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): PayrollBeneficiaryJoinQueryBuilder<M> {
    this.queryBuilder = this.queryBuilder.join({
      table: 'payroll_profiles',
      include: joinFilter.include,
      relation: {
        mainColumn: 'payrollProfileId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinUser(joinFilter: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): PayrollBeneficiaryJoinQueryBuilder<M> {
    this.queryBuilder = this.queryBuilder.join({
      table: 'users',
      include: joinFilter.include,
      relation: {
        mainColumn: 'userId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  join(input: JoinFilter): PayrollBeneficiaryJoinQueryBuilder<M> {
    const joinMap = input.joins;
    const joinType = input.type ?? 'non';
    this.joinUser(joinMap['user']).joinProfile(joinMap['profile']);
    this.queryBuilder.setJoinType(joinType);

    return this;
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
  ): PayrollBeneficiaryJoinQueryBuilder<M> {
    this.queryBuilder = this.queryBuilder.query(input);
    return this;
  }

  async execute(): Promise<PaginatedResponseWithJoins<M>> {
    return fetchJoinData({
      tableName: this.mainTableName,
      pagination: this.queryBuilder.getInput(),
    });
  }
}
