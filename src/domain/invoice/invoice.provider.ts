import { PaginationService } from 'src/core/utils/pagination';
import { InvoiceService } from './invoice.service';
import { AuditLogService } from '../audit-log/audit-log.service';
import { OrganizationService } from '../organization/organization.service';
import { ProductService } from '../product/product.service';
import { ApiKeyService } from '../api-key/api-key.service';
import { JwtService } from '@nestjs/jwt';
import { EmailService } from '../notification/email/email.service';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import { InvoiceItemService } from './services/invoice-item.service';
import { InvoiceCommentService } from './services/invoice-comment.service';
import { InvoiceTaxDiscountService } from './services/invoice-tax-discount.service';

export const InvoiceProviders = [
  InvoiceService,
  InvoiceTaxDiscountService,
  InvoiceItemService,
  InvoiceCommentService,
  PaginationService,
  AuditLogService,
  OrganizationService,
  ProductService,
  ApiKeyService,
  JwtService,
  EmailService,
  SupabaseFileUploadService,
];
