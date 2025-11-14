import {
  FilterQueryOrder,
  PaginatedResponseWithJoins,
} from 'src/core/types/types';
import { PaginatedQueryBuilder } from 'src/core/utils/paginator/builder';
import { JoinFilter } from 'src/core/utils/paginator/query-dto';
import { fetchJoinData } from 'src/core/utils/paginator/query-paginator-join';

export class RevstackVendorJoinQueryBuilder<M> {
  queryBuilder: PaginatedQueryBuilder;
  mainTableName: string;

  constructor(tableName: string) {
    this.queryBuilder = new PaginatedQueryBuilder();
    this.mainTableName = tableName;
  }

  join(input: JoinFilter): RevstackVendorJoinQueryBuilder<M> {
    const joinMap = input.joins;
    const joinType = input.type ?? 'non';

    this.joinOrganization(joinMap['organization']);

    this.queryBuilder.setJoinType(joinType);

    return this;
  }

  joinOrganization(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): RevstackVendorJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }
    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'revstack_organizations',
      include: joinFilter.include,
      relation: {
        mainColumn: 'organizationId',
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
  ): RevstackVendorJoinQueryBuilder<M> {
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
