import {
  FilterQueryOrder,
  PaginatedResponseWithJoins,
} from 'src/core/types/types';
import { PaginatedQueryBuilder } from 'src/core/utils/paginator/builder';
import { JoinFilter } from 'src/core/utils/paginator/query-dto';
import { fetchJoinData } from 'src/core/utils/paginator/query-paginator-join';

export class RevstackOrderJoinQueryBuilder<M> {
  queryBuilder: PaginatedQueryBuilder;
  mainTableName: string;

  constructor(tableName: string) {
    this.queryBuilder = new PaginatedQueryBuilder();
    this.mainTableName = tableName;
  }

  //join product
  joinProduct(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): RevstackOrderJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'products',
      include: joinFilter.include,
      relation: {
        mainColumn: 'productId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  // join customer
  joinCustomer(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): RevstackOrderJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'revstack_customers',
      include: joinFilter.include,
      relation: {
        mainColumn: 'customerId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  join(input: JoinFilter): RevstackOrderJoinQueryBuilder<M> {
    const joinMap = input.joins;
    const joinType = input.type ?? 'non';

    this.joinProduct(joinMap['product']).joinCustomer(joinMap['customer']);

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
  ): RevstackOrderJoinQueryBuilder<M> {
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
