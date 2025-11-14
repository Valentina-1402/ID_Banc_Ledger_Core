import { ApiProperty } from '@nestjs/swagger';

export class PaginationQueryDTO {
  @ApiProperty({ example: 50, type: Number, required: false })
  itemsPerPage?: number;

  @ApiProperty({ example: 1, type: Number, required: false })
  pageNumber?: number;
}

export class PaginationMeta {
  @ApiProperty({
    description: 'First Page',
    type: Number,
  })
  firstPage!: number;

  @ApiProperty({
    description: 'Current Page',
    type: Number,
  })
  currentPage!: number;

  @ApiProperty({
    description: 'Last Page',
    type: Number,
  })
  lastPage!: number;

  @ApiProperty({
    description: 'Total number of rows that is returned for the query',
    type: Number,
  })
  total!: number;

  @ApiProperty({
    type: Number,
  })
  from!: number;

  @ApiProperty({
    type: Number,
  })
  to!: number;
}

export class PaginationFilterDetail {
  limit: number;
  offset: number;
}

export class PaginationQueryService {
  static getPaginationFilterDetail(
    paginationQueryDto: PaginationQueryDTO,
  ): PaginationFilterDetail {
    const pageNumber = paginationQueryDto.pageNumber || 1;
    const limit = paginationQueryDto.itemsPerPage || 20;
    const offset = (pageNumber - 1) * limit;
    return { limit, offset };
  }

  static getMeta(params: {
    totalQueryCount: number;
    totalResultCount: number;
    currentPage: number;
    from: number;
    itemsPerPage: number;
  }): PaginationMeta {
    const divisor =
      params.totalQueryCount === params.itemsPerPage
        ? params.totalResultCount
        : params.itemsPerPage;
    return {
      firstPage: params.totalResultCount > 0 ? 1 : 0,
      total: params.totalQueryCount,
      currentPage: params.currentPage,
      lastPage: Math.ceil(params.totalQueryCount / divisor),
      from: params.totalResultCount > 0 ? params.from + 1 : 0,
      to: params.from + params.totalResultCount,
    };
  }
}
