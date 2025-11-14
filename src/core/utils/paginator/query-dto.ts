import { ApiProperty } from '@nestjs/swagger';
import { FilterQueryOrder } from '../../types/types';
import { AppInputException } from '../../exceptions';
// import { ResourceQueryOrder as GqlResourceQueryOrder } from '@SRC/@generated/graphql-typings/finance/admin';
// import { AppInputException, ResourceQueryOrder } from '@schoolable/common';

export class ChartQueryDto {
  @ApiProperty({
    description: 'Start date in ISO format',
    type: String,
    required: true,
  })
  startDate: string;

  @ApiProperty({
    description: 'End Date in ISO format',
    type: String,
    required: true,
  })
  endDate: string;
}
export class PaginationQueryDto {
  @ApiProperty({
    description: 'Page Size',
    example: 100,
    type: Number,
  })
  pageSize?: number;

  @ApiProperty({
    description: 'Page Number',
    example: 1,
    type: Number,
  })
  pageNumber?: number;

  @ApiProperty({
    description: 'Query Order',
    enum: Object.values(FilterQueryOrder),
    type: String,
  })
  order?: FilterQueryOrder;

  @ApiProperty({
    description:
      'Filter JSON Object. The Json object must be stringified and then encoded using encodeURLComponent',
    required: false,
    type: 'string',
  })
  filterJsonUrlEncoded?: string;
}

export class WalletActivityPaginationQueryDto {
  @ApiProperty({
    description: 'Page Size',
    example: 50,
    type: Number,
    required: false,
  })
  pageSize?: number;

  @ApiProperty({
    description: 'Page Number',
    example: 1,
    type: Number,
    required: false,
  })
  pageNumber?: number;

  @ApiProperty({
    description: 'Query Order',
    enum: Object.values(FilterQueryOrder),
    type: String,
    required: false,
  })
  order?: FilterQueryOrder;

  @ApiProperty({
    description: 'Minimum Amount',
    example: 200,
    type: Number,
    required: false,
  })
  minimumAmount?: number;

  @ApiProperty({
    description: 'Maximum Amount',
    example: 500,
    type: Number,
    required: false,
  })
  maximumAmount?: number;

  @ApiProperty({
    description: 'Start Date (any valid date string)',
    example: 'Sun Feb 25 2024',
    type: String,
    required: false,
  })
  startDate?: string;

  @ApiProperty({
    description: 'End Date (any valid date string)',
    example: 'Sun Feb 25 2024',
    type: String,
    required: false,
  })
  endDate?: string;

  @ApiProperty({
    description:
      'Filter by a specific account / wallet by supplying the internal account Id',
    example: '3848505943',
    type: String,
    required: false,
  })
  internalAccountId?: string;

  @ApiProperty({
    description: 'Filter by a specific report summary Id',
    example: '389a8595-d3aa-4068-be65-a39b44e5aa3b',
    type: String,
    required: false,
  })
  reportSummaryId?: string;

  @ApiProperty({
    description: 'Filter by transaction type e.g credit (cr) or debit(dr)',
    example: 'cr',
    type: String,
    required: false,
  })
  type?: string;

  @ApiProperty({
    description:
      'Filter by transaction activity type e.g wallet_to_wallet, wallet_to_bank, bank_to_wallet',
    example: 'bank_to_wallet',
    type: String,
    required: false,
  })
  transactionCategory?: string;

  @ApiProperty({
    description: 'Filter by kind of activity e.g transaction or peripheral',
    example: 'transaction',
    type: String,
    required: false,
  })
  activity?: string;
}

export class WalletReportSummaryPaginationQueryDto {
  @ApiProperty({
    description: 'Page Size',
    example: 50,
    type: Number,
    required: false,
  })
  pageSize?: number;

  @ApiProperty({
    description: 'Page Number',
    example: 1,
    type: Number,
    required: false,
  })
  pageNumber?: number;

  @ApiProperty({
    description: 'Query Order',
    enum: Object.values(FilterQueryOrder),
    type: String,
    required: false,
  })
  order?: FilterQueryOrder;

  @ApiProperty({
    description: 'Start Date (any valid date string)',
    example: 'Sun Feb 25 2024',
    type: String,
    required: false,
  })
  startDate?: string;

  @ApiProperty({
    description: 'End Date (any valid date string)',
    example: 'Sun Feb 25 2024',
    type: String,
    required: false,
  })
  endDate?: string;
}

export class VirtualAccountInflowPaginationQueryDto {
  @ApiProperty({
    description: 'Page Size',
    example: 100,
    type: Number,
    required: false,
  })
  pageSize?: number;

  @ApiProperty({
    description: 'Page Number',
    example: 1,
    type: Number,
    required: false,
  })
  pageNumber?: number;

  @ApiProperty({
    description: 'Inflow Status',
    example: 'pending',
    type: String,
    required: false,
  })
  status?: string;

  @ApiProperty({
    description: 'Provider account number',
    example: '86837463743',
    type: String,
    required: false,
  })
  providerAccountNumber?: string;

  @ApiProperty({
    description: 'Query Order',
    enum: Object.values(FilterQueryOrder),
    type: String,
  })
  order?: FilterQueryOrder;
}

export class VirtualAccountOutflowPaginationQueryDto {
  @ApiProperty({
    description: 'Page Size',
    example: 100,
    type: Number,
    required: false,
  })
  pageSize?: number;

  @ApiProperty({
    description: 'Page Number',
    example: 1,
    type: Number,
    required: false,
  })
  pageNumber?: number;

  @ApiProperty({
    description: 'Outflow Status',
    example: 'pending',
    type: String,
    required: false,
  })
  status?: string;

  @ApiProperty({
    description: 'Internal account number',
    example: '86837463743',
    type: String,
    required: false,
  })
  internalAccountNumber?: string;

  @ApiProperty({
    description: 'Query Order',
    enum: Object.values(FilterQueryOrder),
    type: String,
  })
  order?: FilterQueryOrder;
}

type HttpPartialQuery = {
  order: FilterQueryOrder;
  pageNumber: number;
  pageSize: number;
};

export type HttpFullQuery = HttpPartialQuery & {
  filter?: Record<string, unknown>;
  filterWithJoin?: JoinFilter;
};

export type HttpFullQueryWithNoPagination = {
  filter?: Record<string, unknown>;
  filterWithJoin?: JoinFilter;
  order: FilterQueryOrder;
};

export type JoinFilter = {
  filter: Record<string, unknown>;
  type?: string;
  joins: Record<
    string,
    {
      include?: boolean;
      on?: Record<string, unknown>;
    }
  >;
};

export class HttpResourceQuery {
  static extractPartialQuery(query: PaginationQueryDto): HttpPartialQuery {
    return {
      order:
        query.order === 'NEWEST_FIRST'
          ? FilterQueryOrder.NEWEST_FIRST
          : FilterQueryOrder.OLDEST_FIRST,
      pageNumber: query.pageNumber ? Number(query.pageNumber) : 1,
      pageSize: query.pageSize ? Number(query.pageSize) : 100,
    };
  }
  static extractJsonFilterAsString(
    query: PaginationQueryDto,
  ): string | undefined {
    let jsonString = '';
    const urlEncodedString = query.filterJsonUrlEncoded;

    if (!urlEncodedString) return;

    try {
      jsonString = decodeURIComponent(urlEncodedString);
    } catch (e) {
      throw new AppInputException('Invalid URLencoded string!');
    }

    try {
      JSON.parse(jsonString); // to check if the string is a valid jsonString

      return jsonString;
    } catch (e) {
      throw new AppInputException('Invalid JSON string!');
    }
  }

  static extractJsonFilter(
    query: PaginationQueryDto,
  ): Record<string, unknown> | undefined {
    let jsonString = '';
    const urlEncodedString = query.filterJsonUrlEncoded;

    if (!urlEncodedString) return;

    try {
      jsonString = decodeURIComponent(urlEncodedString);
    } catch (e) {
      throw new AppInputException('Invalid URLencoded string!');
    }

    try {
      const json = JSON.parse(jsonString);

      return <Record<string, unknown>>json;
    } catch (e) {
      throw new AppInputException('Invalid JSON string!');
    }
  }

  static extractJsonFilterWithJoin(
    query: PaginationQueryDto,
  ): JoinFilter | undefined {
    let jsonString = '';
    const urlEncodedString = query.filterJsonUrlEncoded;

    if (!urlEncodedString) return;

    try {
      jsonString = decodeURIComponent(urlEncodedString);
    } catch (e) {
      throw new AppInputException('Invalid URLencoded string!');
    }

    try {
      const json = JSON.parse(jsonString);

      if (!json) return;

      if (!json.joins) {
        return {
          filter: json.filter ?? {},
          joins: {},
        };
      } else {
        return {
          ...json,
          filter: json.filter ?? {},
        };
      }
    } catch (e) {
      throw new AppInputException('Invalid JSON string!');
    }
  }

  static extractQuery(query: PaginationQueryDto): HttpFullQuery {
    const partialQuery = HttpResourceQuery.extractPartialQuery(query);
    const filter = HttpResourceQuery.extractJsonFilterWithJoin(query);

    return {
      ...partialQuery,
      filter: filter && !filter.joins ? filter : undefined,
      filterWithJoin: filter && filter.joins ? filter : undefined,
    };
  }

  static mergeQueryFilter(
    httpQuery: HttpFullQuery,
    otherFilter: Record<string, unknown>,
  ): HttpFullQuery {
    if (httpQuery.filterWithJoin) {
      const filter = httpQuery.filterWithJoin.filter;
      const isEmpty = Object.keys(filter).length === 0;

      const newFilter = isEmpty
        ? otherFilter
        : {
            $and: [filter, otherFilter],
          };
      httpQuery.filterWithJoin.filter = newFilter;
    } else if (httpQuery.filter) {
      const filter = httpQuery.filter;
      const isEmpty = Object.keys(filter).length === 0;

      const newFilter = isEmpty
        ? otherFilter
        : {
            $and: [httpQuery.filter, otherFilter],
          };
      httpQuery.filter = newFilter;
    } else {
      httpQuery.filter = otherFilter;
    }

    return httpQuery;
  }
}
