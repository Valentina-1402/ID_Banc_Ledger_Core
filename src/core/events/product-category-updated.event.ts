import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class ProductCategoryUpdatedEvent extends IntegrationEvent<ProductCategoryUpdatedEvent> {
  productCategoryId!: string;
  name!: string;
  active!: boolean;
  updatedAt!: string;
}
