import { Module } from '@nestjs/common';
import { ProductCategoryController } from './product-category/product-category.controller';
import { DatabaseModule } from 'src/core/database/database.module';
import { NotificationModule } from '../notification/notification.module';
import { productProviders } from './product.provider';
import { ProductController } from './product.controller';

@Module({
  imports: [DatabaseModule, NotificationModule],
  providers: productProviders,
  controllers: [ProductCategoryController, ProductController],
})
export class ProductModule {}
