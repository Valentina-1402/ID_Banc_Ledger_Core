import { PaginatedQueryBuilder } from 'src/core/utils/paginator/builder';
import {
  FilterQueryOrder,
  PaginatedResponseWithJoins,
} from 'src/core/types/types';
import { fetchJoinData } from 'src/core/utils/paginator/query-paginator-join';
import { JoinFilter } from 'src/core/utils/paginator/query-dto';

export class ProductJoinQueryBuilder<M> {
  queryBuilder: PaginatedQueryBuilder;
  mainTableName: string;

  constructor(tableName: string) {
    this.queryBuilder = new PaginatedQueryBuilder();
    this.mainTableName = tableName;
    this.joinProductImages();
  }

  join(input: JoinFilter): ProductJoinQueryBuilder<M> {
    const joinMap = input.joins;
    const joinType = input.type ?? 'right';

    this.joinCategory(joinMap['category']).joinOrganization(
      joinMap['organization'],
    );

    this.queryBuilder.setJoinType(joinType);

    return this;
  }

  joinOrganization(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): ProductJoinQueryBuilder<M> {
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

  joinCategory(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): ProductJoinQueryBuilder<M> {
    if (!joinFilter) {
      return this;
    }

    if (joinFilter.include === undefined && !joinFilter.on) {
      return this;
    }

    this.queryBuilder = this.queryBuilder.join({
      table: 'product_categories',
      include: joinFilter.include,
      relation: {
        mainColumn: 'categoryId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: joinFilter.on ?? {},
    });

    return this;
  }

  joinProductImages(): ProductJoinQueryBuilder<M> {
    this.queryBuilder.setJoinType('INNER JOIN');
    this.queryBuilder = this.queryBuilder.join({
      table: 'product_images',
      include: true, // Always include product images
      relation: {
        mainColumn: 'id', // Assuming the main table has an id column
        joinColumn: 'productId', // Assuming the product_images table has a productId column
        commonType: 'varchar', // Assuming the common type between the columns is varchar
      },
      on: {}, // No additional join conditions specified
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
  ): ProductJoinQueryBuilder<M> {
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
