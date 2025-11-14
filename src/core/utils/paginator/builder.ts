import { REPOSITORY_TABLE_FIELDS } from 'src/core/constants';
import { PaginationInput, FilterQueryOrder } from 'src/core/types/types';
export class PaginatedQueryBuilder {
  private input: PaginationInput;
  private joinMap: Map<string, any>;

  constructor() {
    this.input = {
      pageNumber: 1,
      pageSize: 50,
      order: FilterQueryOrder.OLDEST_FIRST,
    };
    this.joinMap = new Map();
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
  ): PaginatedQueryBuilder {
    if (input) {
      this.input.filter = input.filter;
      if (input.pageNumber) this.input.pageNumber = input.pageNumber;

      if (input.pageSize) this.input.pageSize = input.pageSize;

      if (input.order) this.input.order = input.order;

      return this;
    } else {
      return this;
    }
  }

  join(input: {
    table: string;
    include?: boolean;
    relation: {
      mainColumn: string;
      joinColumn: string;
      commonType: string;
    };
    on: Record<string, unknown>;
  }): PaginatedQueryBuilder {
    const fields = REPOSITORY_TABLE_FIELDS[input.table];
    if (this.input.join && this.input.join.joins) {
      if (!this.joinMap.get(input.table)) {
        this.input.join.joins.push({
          ...input,
          fields,
        });

        this.joinMap.set(input.table, input);
      }
    } else {
      this.input.join = {
        type: '',
        joins: [
          {
            ...input,
            fields,
          },
        ],
      };
      this.joinMap.set(input.table, input);
    }

    return this;
  }

  setJoinType(joinType: string): PaginatedQueryBuilder {
    if (this.input.join) {
      this.input.join.type = joinType;
    }
    return this;
  }

  getInput(): PaginationInput {
    return this.input;
  }
}
