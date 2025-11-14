import { PaginatedQueryBuilder } from 'src/core/utils/paginator/builder';
import {
  FilterQueryOrder,
  PaginatedResponseWithJoins,
} from 'src/core/types/types';
import { fetchJoinData } from 'src/core/utils/paginator/query-paginator-join';
import { JoinFilter } from 'src/core/utils/paginator/query-dto';

export class WalletJoinQueryBuilder<M> {
  queryBuilder: PaginatedQueryBuilder;
  mainTableName: string;

  constructor(tableName: string) {
    this.queryBuilder = new PaginatedQueryBuilder();
    this.mainTableName = tableName;
  }
  joinWalletProvider(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): WalletJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'wallet_provider_links',
      include: joinFilter.include,
      relation: {
        mainColumn: 'accountNumber',
        joinColumn: 'accountNumber',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinOrganization(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): WalletJoinQueryBuilder<M> {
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

  joinUser(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): WalletJoinQueryBuilder<M> {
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
        mainColumn: 'ownerId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinProfile(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): WalletJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'wallet_profile',
      include: joinFilter.include,
      relation: {
        mainColumn: 'profileId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinKyc(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): WalletJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'wallet_kyc',
      include: joinFilter.include,
      relation: {
        mainColumn: 'kycId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  join(input: JoinFilter): WalletJoinQueryBuilder<M> {
    const joinMap = input.joins;
    const joinType = input.type ?? 'non';
    this.joinUser(joinMap['user'])
      .joinOrganization(joinMap['organization'])
      .joinWalletProvider(joinMap['provider'])
      .joinKyc(joinMap['kyc'])
      .joinProfile(joinMap['profile']);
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
  ): WalletJoinQueryBuilder<M> {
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
