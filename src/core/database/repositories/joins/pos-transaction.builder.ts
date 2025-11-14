import { PaginatedQueryBuilder } from 'src/core/utils/paginator/builder';
import {
  FilterQueryOrder,
  PaginatedResponseWithJoins,
} from 'src/core/types/types';
import { fetchJoinData } from 'src/core/utils/paginator/query-paginator-join';
import { JoinFilter } from 'src/core/utils/paginator/query-dto';

export class PosTransactionJoinQueryBuilder<M> {
  queryBuilder: PaginatedQueryBuilder;
  mainTableName: string;

  constructor(tableName: string) {
    this.queryBuilder = new PaginatedQueryBuilder();
    this.mainTableName = tableName;
  }
  joinWallet(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): PosTransactionJoinQueryBuilder<M> {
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

  joinSettlementGroup(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): PosTransactionJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'pos_settlement_groups',
      include: joinFilter.include,
      relation: {
        mainColumn: 'settlementGroupId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinPosProfiles(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): PosTransactionJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'pos_terminal_profiles',
      include: joinFilter.include,
      relation: {
        mainColumn: 'posProfileId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinVendor(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): PosTransactionJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'pos_vendors',
      include: joinFilter.include,
      relation: {
        mainColumn: 'vendorId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinCallbacks(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): PosTransactionJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'pos_terminal_callbacks',
      include: joinFilter.include,
      relation: {
        mainColumn: 'callbackId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  join(input: JoinFilter): PosTransactionJoinQueryBuilder<M> {
    const joinMap = input.joins;
    const joinType = input.type ?? 'non';

    this.joinSettlementGroup(joinMap['settlementGroup'])
      .joinPosProfiles(joinMap['posProfile'])
      .joinWallet(joinMap['wallet'])
      .joinCallbacks(joinMap['callbacks'])
      .joinVendor(joinMap['vendor']);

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
  ): PosTransactionJoinQueryBuilder<M> {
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
