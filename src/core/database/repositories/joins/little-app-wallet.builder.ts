import { PaginatedQueryBuilder } from 'src/core/utils/paginator/builder';
import {
  FilterQueryOrder,
  PaginatedResponseWithJoins,
} from 'src/core/types/types';
import { fetchJoinData } from 'src/core/utils/paginator/query-paginator-join';
import { JoinFilter } from 'src/core/utils/paginator/query-dto';

export class LittleAppWalletJoinQueryBuilder<M> {
  queryBuilder: PaginatedQueryBuilder;
  mainTableName: string;

  constructor(tableName: string) {
    this.queryBuilder = new PaginatedQueryBuilder();
    this.mainTableName = tableName;
  }
  joinWallet(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): LittleAppWalletJoinQueryBuilder<M> {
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

  joinLittleUser(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): LittleAppWalletJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'little_app_users',
      include: joinFilter.include,
      relation: {
        mainColumn: 'littleUserId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  join(input: JoinFilter): LittleAppWalletJoinQueryBuilder<M> {
    const joinMap = input.joins;
    const joinType = input.type ?? 'non';
    this.joinLittleUser(joinMap['littleUser']).joinWallet(joinMap['wallet']);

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
  ): LittleAppWalletJoinQueryBuilder<M> {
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
