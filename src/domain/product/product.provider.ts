import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import { ProductCategoryService } from './product-category/product-category.service';
import { ProductService } from './product.service';

export const productProviders = [
    ProductCategoryService,
    ProductService,
    SupabaseFileUploadService,
];
