import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class ProductCategoryDeletedEvent extends IntegrationEvent<ProductCategoryDeletedEvent> {
    productCategoryId!: string;
    name!: string;
    active!: boolean;
    deletedAt!: Date;
}
