import { PaginatedQueryBuilder } from 'src/core/utils/paginator/builder';
import {
  FilterQueryOrder,
  PaginatedResponseWithJoins,
} from 'src/core/types/types';
import { fetchJoinData } from 'src/core/utils/paginator/query-paginator-join';
import { JoinFilter } from 'src/core/utils/paginator/query-dto';

export class RevstackCustomerGroupJoinQueryBuilder<M> {
  queryBuilder: PaginatedQueryBuilder;
  mainTableName: string;

  constructor(tableName: string) {
    this.queryBuilder = new PaginatedQueryBuilder();
    this.mainTableName = tableName;
  }

  joinGroup(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): RevstackCustomerGroupJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'revstack_groups',
      include: joinFilter['include'],
      relation: {
        mainColumn: 'groupId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter['on'] ?? {},
    });

    return this;
  }

  joinCustomer(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): RevstackCustomerGroupJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'revstack_customers',
      include: joinFilter['include'],
      relation: {
        mainColumn: 'customerId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter['on'] ?? {},
    });

    return this;
  }

  join(input: JoinFilter): RevstackCustomerGroupJoinQueryBuilder<M> {
    const joinMap = input.joins;
    const joinType = input.type ?? 'non';

    this.joinGroup(joinMap['group']).joinCustomer(joinMap['customer']);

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
  ): RevstackCustomerGroupJoinQueryBuilder<M> {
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
