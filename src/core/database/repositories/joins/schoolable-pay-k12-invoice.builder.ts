import { PaginatedQueryBuilder } from 'src/core/utils/paginator/builder';
import {
  FilterQueryOrder,
  PaginatedResponseWithJoins,
} from 'src/core/types/types';
import { fetchJoinData } from 'src/core/utils/paginator/query-paginator-join';
import { JoinFilter } from 'src/core/utils/paginator/query-dto';

export class SchoolablePayK12InvoiceJoinQueryBuilder<M> {
  queryBuilder: PaginatedQueryBuilder;
  mainTableName: string;

  constructor(tableName: string) {
    this.queryBuilder = new PaginatedQueryBuilder();
    this.mainTableName = tableName;
  }

  join(input: JoinFilter): SchoolablePayK12InvoiceJoinQueryBuilder<M> {
    const joinMap = input.joins;
    const joinType = input.type ?? 'non';

    this.joinStudent(joinMap['student'])
      .joinInvoice(joinMap['invoice'])
      .joinSession(joinMap['session'])
      .joinTerm(joinMap['term'])
      .joinClassroom(joinMap['classroom']);

    this.queryBuilder.setJoinType(joinType);

    return this;
  }

  joinStudent(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): SchoolablePayK12InvoiceJoinQueryBuilder<M> {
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

  joinInvoice(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): SchoolablePayK12InvoiceJoinQueryBuilder<M> {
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

  joinClassroom(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): SchoolablePayK12InvoiceJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'schoolable_pay_classrooms',
      include: joinFilter.include,
      relation: {
        mainColumn: 'classroomId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinSession(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): SchoolablePayK12InvoiceJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'schoolable_pay_sessions',
      include: joinFilter.include,
      relation: {
        mainColumn: 'sessionId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinTerm(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): SchoolablePayK12InvoiceJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'schoolable_pay_terms',
      include: joinFilter.include,
      relation: {
        mainColumn: 'termId',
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
  ): SchoolablePayK12InvoiceJoinQueryBuilder<M> {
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
