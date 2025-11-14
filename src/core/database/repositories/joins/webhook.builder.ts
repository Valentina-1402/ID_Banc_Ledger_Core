import { PaginatedQueryBuilder } from 'src/core/utils/paginator/builder';
import {
  FilterQueryOrder,
  PaginatedResponseWithJoins,
} from 'src/core/types/types';
import { fetchJoinData } from 'src/core/utils/paginator/query-paginator-join';
import { JoinFilter } from 'src/core/utils/paginator/query-dto';

export class WebhookJoinQueryBuilder<M> {
  queryBuilder: PaginatedQueryBuilder;
  mainTableName: string;

  constructor(tableName: string) {
    this.queryBuilder = new PaginatedQueryBuilder();
    this.mainTableName = tableName;
  }
  joinOrganization(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): WebhookJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'organizations',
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

  //   joinUser(joinFilter?: {
  //     include?: boolean;
  //     on?: Record<string, unknown>;
  //   }): WebhookJoinQueryBuilder<M> {
  //     if (!joinFilter) {
  //       return this;
  //     }

  //     if (joinFilter.include === undefined && !joinFilter.on) {
  //       return this;
  //     }

  //     this.queryBuilder = this.queryBuilder.join({
  //       table: 'users',
  //       include: joinFilter.include,
  //       relation: {
  //         mainColumn: 'ownerId',
  //         joinColumn: 'id',
  //         commonType: 'varchar',
  //       },
  //       on: joinFilter.on ?? {},
  //     });

  //     return this;
  //   }

  join(input: JoinFilter): WebhookJoinQueryBuilder<M> {
    const joinMap = input.joins;
    const joinType = input.type ?? 'non';
    this.joinOrganization(joinMap['organization']);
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
  ): WebhookJoinQueryBuilder<M> {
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
