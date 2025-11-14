import {
  FilterQueryOrder,
  PaginatedResponseWithJoins,
} from 'src/core/types/types';
import { PaginatedQueryBuilder } from 'src/core/utils/paginator/builder';
import { JoinFilter } from 'src/core/utils/paginator/query-dto';
import { fetchJoinData } from 'src/core/utils/paginator/query-paginator-join';

export class RevstackProductJoinQueryBuilder<M> {
  queryBuilder: PaginatedQueryBuilder;
  mainTableName: string;

  constructor(tableName: string) {
    this.queryBuilder = new PaginatedQueryBuilder();
    this.mainTableName = tableName;
  }
  join(input: JoinFilter): RevstackProductJoinQueryBuilder<M> {
    console.log('joinFilter>>>', input);
    const joinMap = input.joins;
    const joinType = input.type ?? 'non';
    this.joinImage(joinMap['images'])
      .joinOptions(joinMap['options'])
      .joinVariants(joinMap['variants'])
      .joinCategory(joinMap['category'])
      .joinOrganization(joinMap['organization']);

    this.queryBuilder.setJoinType(joinType);

    return this;
  }
  joinImage(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): RevstackProductJoinQueryBuilder<M> {
    this.queryBuilder = this.queryBuilder.join({
      table: 'product_images',
      include: true,
      relation: {
        mainColumn: 'id',
        joinColumn: 'productId',
        commonType: 'varchar',
      },
      on: {},
    });

    return this;
  }
  joinOptions(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): RevstackProductJoinQueryBuilder<M> {
    // if (!joinFilter) {
    //   return this;
    // }

    // if (joinFilter.include === undefined && !joinFilter.on) {
    //   return this;
    // }

    this.queryBuilder = this.queryBuilder.join({
      table: 'product_options',
      include: true,
      relation: {
        mainColumn: 'id',
        joinColumn: 'productId',
        commonType: 'varchar',
      },
      on: {},
    });
    console.log('joinFilter>>>', joinFilter);

    return this;
  }
  joinVariants(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): RevstackProductJoinQueryBuilder<M> {
    // if (!joinFilter) {
    //   return this;
    // }

    // if (joinFilter.include === undefined && !joinFilter.on) {
    //   return this;
    // }

    this.queryBuilder = this.queryBuilder.join({
      table: 'product_variants',
      include: true,
      relation: {
        mainColumn: 'id',
        joinColumn: 'productId',
        commonType: 'varchar',
      },
      on: {},
    });

    console.log('joinFilterVar>>>', joinFilter);

    return this;
  }
  joinOrganization(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): RevstackProductJoinQueryBuilder<M> {
    // if (!joinFilter) {
    //   return this;
    // }
    // if (joinFilter.include === undefined && !joinFilter.on) {
    //   return this;
    // }

    // this.queryBuilder = this.queryBuilder.join({
    //   table: 'revstack_organizations',
    //   include: true,
    //   relation: {
    //     mainColumn: 'organizationId',
    //     joinColumn: 'id',
    //     commonType: 'varchar',
    //   },
    //   on: {},
    // });
    console.log('joinFilterOrg>>>', joinFilter);

    return this;
  }

  joinCategory(joinFilter?: {
    include?: boolean;
    on?: Record<string, unknown>;
  }): RevstackProductJoinQueryBuilder<M> {
    // if (!joinFilter) {
    //   return this;
    // }

    // if (joinFilter.include === undefined && !joinFilter.on) {
    //   return this;
    // }
    console.log('joinFilter', joinFilter);

    this.queryBuilder = this.queryBuilder.join({
      table: 'product_categories',
      include: false,
      relation: {
        mainColumn: 'categoryId',
        joinColumn: 'id',
        commonType: 'varchar',
      },
      on: {},
    });

    console.log('joinFilterCat>>>', joinFilter);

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
  ): RevstackProductJoinQueryBuilder<M> {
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
