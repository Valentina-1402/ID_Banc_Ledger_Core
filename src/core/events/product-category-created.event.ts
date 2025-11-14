import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class ProductCategoryCreatedEvent extends IntegrationEvent<ProductCategoryCreatedEvent> {
    productCategoryId!: string;
    name!: string;
    active!: boolean;
    createdAt!: string;
}
