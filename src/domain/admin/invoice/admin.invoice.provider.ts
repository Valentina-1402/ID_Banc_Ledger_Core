import { AdminInvoiceService } from './admin.invoice.service';
import { InvoiceProviders } from 'src/domain/invoice/invoice.provider';

export const AdminInvoiceProvider = [AdminInvoiceService, ...InvoiceProviders];
