import { PaginatedQueryBuilder } from 'src/core/utils/paginator/builder';
import {
  FilterQueryOrder,
  PaginatedResponseWithJoins,
} from 'src/core/types/types';
import { JoinFilter } from 'src/core/utils/paginator/query-dto';
import { fetchJoinData } from 'src/core/utils/paginator/query-paginator-join';

export class SchoolablePayStudentJoinQueryBuilder<M> {
  queryBuilder: PaginatedQueryBuilder;
  mainTableName: string;

  constructor(tableName: string) {
    this.queryBuilder = new PaginatedQueryBuilder();
    this.mainTableName = tableName;
  }

  join(input: JoinFilter): SchoolablePayStudentJoinQueryBuilder<M> {
    const joinMap = input.joins;
    const joinType = input.type ?? 'non';

    this.joinUser(joinMap['user'])
      .joinSchool(joinMap['school'])
      .joinWallet(joinMap['wallet']);

    this.queryBuilder.setJoinType(joinType);

    return this;
  }

  joinUser(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): SchoolablePayStudentJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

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

  joinSchool(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): SchoolablePayStudentJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'schoolable_pay_schools',
      include: joinFilter.include,
      relation: {
        mainColumn: 'schoolId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinWallet(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): SchoolablePayStudentJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'wallets',
      include: joinFilter.include,
      relation: {
        mainColumn: 'walletId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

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
  ): SchoolablePayStudentJoinQueryBuilder<M> {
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
