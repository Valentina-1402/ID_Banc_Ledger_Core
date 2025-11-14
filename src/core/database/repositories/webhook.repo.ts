import { ModelRepository } from './repository';
import { WebhookJoinQueryBuilder } from './joins/webhook.builder';
import { FilterQueryOrder } from 'src/core/types/types';
import WebhookModel from '../models/webhook.model';

export class WebhookRepository extends ModelRepository<WebhookModel> {
  modelName = WebhookModel.name;

  constructor() {
    super(WebhookModel.name, WebhookModel.tableName);
    this.initFields(WebhookModel);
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
  ): WebhookJoinQueryBuilder<WebhookModel> {
    const queryBuilder = new WebhookJoinQueryBuilder<WebhookModel>(
      WebhookModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
