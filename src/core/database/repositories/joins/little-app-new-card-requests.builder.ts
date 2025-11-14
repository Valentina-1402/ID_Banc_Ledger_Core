import { PaginatedQueryBuilder } from 'src/core/utils/paginator/builder';
import {
  FilterQueryOrder,
  PaginatedResponseWithJoins,
} from 'src/core/types/types';
import { fetchJoinData } from 'src/core/utils/paginator/query-paginator-join';
import { JoinFilter } from 'src/core/utils/paginator/query-dto';

export class LittleAppNewCardRequestsJoinQueryBuilder<M> {
  queryBuilder: PaginatedQueryBuilder;
  mainTableName: string;

  constructor(tableName: string) {
    this.queryBuilder = new PaginatedQueryBuilder();
    this.mainTableName = tableName;
  }

  join(input: JoinFilter): LittleAppNewCardRequestsJoinQueryBuilder<M> {
    const joinMap = input.joins;
    const joinType = input.type ?? 'non';

    this
      .joinWallet(joinMap['wallet'])
      .joinUser(joinMap['user'])
      .joinOrganization(joinMap['organization'])
      .joinVirtualBalance(joinMap['balance'])
      .joinLittleUser(joinMap['little_user']);

    this.queryBuilder.setJoinType(joinType);

    return this;
  }

  joinWallet(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): LittleAppNewCardRequestsJoinQueryBuilder<M> {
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
        mainColumn: 'childWalletId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinVirtualBalance(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): LittleAppNewCardRequestsJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'virtual_wallet_balances',
      include: joinFilter.include,
      relation: {
        mainColumn: 'childWalletId',
        joinColumn: 'walletId',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinUser(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): LittleAppNewCardRequestsJoinQueryBuilder<M> {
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
        mainColumn: 'childUserId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinOrganization(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): LittleAppNewCardRequestsJoinQueryBuilder<M> {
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
        mainColumn: 'schoolId',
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
  }): LittleAppNewCardRequestsJoinQueryBuilder<M> {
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

  query(
    input:
      | {
          order?: FilterQueryOrder;
          pageSize?: number;
          pageNumber?: number;
          filter?: Record<string, unknown>;
        }
      | undefined,
  ): LittleAppNewCardRequestsJoinQueryBuilder<M> {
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
