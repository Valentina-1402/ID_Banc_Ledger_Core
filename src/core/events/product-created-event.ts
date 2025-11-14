import { IntegrationEvent } from "src/domain/notification/event/integration-event.abstract";
import {
    Product_Inventory_Type,
    Product_Status,
    Product_Type,
} from '../types/enums/product.enums';

export class ProductCreatedEvent extends IntegrationEvent<ProductCreatedEvent> {
    productId: string;
    productCategoryId: string;
    organizationId: string;
    name!: string;
    type!: Product_Type;
    price!: string;
    availableQuantity!: number;
    status!: Product_Status;
    inventoryType!: Product_Inventory_Type;
    createdAt!: string;
}
