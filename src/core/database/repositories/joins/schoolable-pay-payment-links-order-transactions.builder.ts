import { PaginatedQueryBuilder } from 'src/core/utils/paginator/builder';
import {
  FilterQueryOrder,
  PaginatedResponseWithJoins,
} from 'src/core/types/types';
import { fetchJoinData } from 'src/core/utils/paginator/query-paginator-join';
import { JoinFilter } from 'src/core/utils/paginator/query-dto';

export class SchoolablePayPaymentLinkOrderTransactionsJoinQueryBuilder<M> {
  queryBuilder: PaginatedQueryBuilder;
  mainTableName: string;

  constructor(tableName: string) {
    this.queryBuilder = new PaginatedQueryBuilder();
    this.mainTableName = tableName;
  }

  join(input: JoinFilter): SchoolablePayPaymentLinkOrderTransactionsJoinQueryBuilder<M> {
    const joinMap = input.joins;
    const joinType = input.type ?? 'non';

    this
      .joinSchool(joinMap['school'])
      .joinInvoice(joinMap['invoice'])
      .joinOrder(joinMap['order'])
      .joinStudent(joinMap['student'])
      .joinWallet(joinMap['wallet'])
      .joinTransaction(joinMap['transaction'])
      .joinPaymentLink(joinMap['paymentLink']);

    this.queryBuilder.setJoinType(joinType);

    return this;
  }

  joinPaymentLink(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): SchoolablePayPaymentLinkOrderTransactionsJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'schoolable_pay_payment_links',
      include: joinFilter.include,
      relation: {
        mainColumn: 'paymentLinkId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinOrder(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): SchoolablePayPaymentLinkOrderTransactionsJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'schoolable_pay_payment_links_orders',
      include: joinFilter.include,
      relation: {
        mainColumn: 'orderId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinInvoice(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): SchoolablePayPaymentLinkOrderTransactionsJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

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

  joinSchool(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): SchoolablePayPaymentLinkOrderTransactionsJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'schoolable_pay_schools',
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

  joinStudent(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): SchoolablePayPaymentLinkOrderTransactionsJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'schoolable_pay_students',
      include: joinFilter.include,
      relation: {
        mainColumn: 'studentId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinWallet(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): SchoolablePayPaymentLinkOrderTransactionsJoinQueryBuilder<M> {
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

  joinTransaction(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): SchoolablePayPaymentLinkOrderTransactionsJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'wallet_transactions',
      include: joinFilter.include,
      relation: {
        mainColumn: 'transactionId',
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
  ): SchoolablePayPaymentLinkOrderTransactionsJoinQueryBuilder<M> {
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
