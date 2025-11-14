import { PaginatedQueryBuilder } from 'src/core/utils/paginator/builder';
import {
  FilterQueryOrder,
  PaginatedResponseWithJoins,
} from 'src/core/types/types';
import { fetchJoinData } from 'src/core/utils/paginator/query-paginator-join';
import { JoinFilter } from 'src/core/utils/paginator/query-dto';

export class PosVendorSettlementApprovalQueryBuilder<M> {
  queryBuilder: PaginatedQueryBuilder;
  mainTableName: string;

  constructor(tableName: string) {
    this.queryBuilder = new PaginatedQueryBuilder();
    this.mainTableName = tableName;
  }

  joinSettlementGroup(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): PosVendorSettlementApprovalQueryBuilder<M> {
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

  joinVendor(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): PosVendorSettlementApprovalQueryBuilder<M> {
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

  join(input: JoinFilter): PosVendorSettlementApprovalQueryBuilder<M> {
    const joinMap = input.joins;
    const joinType = input.type ?? 'non';
    this.joinSettlementGroup(joinMap['settlementGroup']).joinVendor(
      joinMap['vendor'],
    );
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
  ): PosVendorSettlementApprovalQueryBuilder<M> {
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
