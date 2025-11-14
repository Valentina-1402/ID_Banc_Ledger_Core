import {
  FilterQueryOrder,
  PaginatedResponseWithJoins,
} from 'src/core/types/types';
import { PaginatedQueryBuilder } from 'src/core/utils/paginator/builder';
import { JoinFilter } from 'src/core/utils/paginator/query-dto';
import { fetchJoinData } from 'src/core/utils/paginator/query-paginator-join';

export class RevstackInvoiceJoinQueryBuilder<M> {
  queryBuilder: PaginatedQueryBuilder;
  mainTableName: string;

  constructor(tableName: string) {
    this.queryBuilder = new PaginatedQueryBuilder();
    this.mainTableName = tableName;
  }

  join(input: JoinFilter): RevstackInvoiceJoinQueryBuilder<M> {
    const joinMap = input.joins;
    const joinType = input.type ?? 'non';

    this.joinOwner(joinMap['owner'])
      .joinIssuer(joinMap['receiver'])
      .joinOrganization(joinMap['organization'])
      .joinInvoice(joinMap['invoice']);

    this.queryBuilder.setJoinType(joinType);

    return this;
  }

  joinInvoice(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): RevstackInvoiceJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    // if (joinFilter.include === undefined && !joinFilter.on) {
    //   return this;
    // }

    this.queryBuilder = this.queryBuilder.join({
      table: 'invoices',
      include: joinFilter.include,
      relation: {
        mainColumn: 'invoiceId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinIssuer(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): RevstackInvoiceJoinQueryBuilder<M> {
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
        mainColumn: 'issuerId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinOwner(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): RevstackInvoiceJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'revstack_users',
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

  joinOrganization(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): RevstackInvoiceJoinQueryBuilder<M> {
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
        mainColumn: 'revstackOrganizationId',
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
  ): RevstackInvoiceJoinQueryBuilder<M> {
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
