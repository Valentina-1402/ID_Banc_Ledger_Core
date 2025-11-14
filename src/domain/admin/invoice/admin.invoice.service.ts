import { Injectable } from '@nestjs/common';
import { AdminInvoiceQueryDto } from './dto/admin-invoice-query.dto';
import { InvoiceService } from 'src/domain/invoice/invoice.service';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';

@Injectable()
export class AdminInvoiceService {
  private static GET_FOR_ALL = '';

  constructor(private readonly invoiceService: InvoiceService) {}

  async getAllInvoices(query: AdminInvoiceQueryDto, queryInput: HttpFullQuery) {
    const queryParams: any = {};

    if (query.status) queryParams.status = query.status;

    if (query.organization) {
      return await this.invoiceService.getAllInvoice(
        query.organization,
        queryInput,
      );
    }

    return await this.invoiceService.getAllInvoice(
      AdminInvoiceService.GET_FOR_ALL,
      queryInput,
    );
  }

  async getInvoiceById(invoiceId: string) {
    const invoice = await this.invoiceService.findInvoiceById(invoiceId);
    return await this.invoiceService.getPrettyInvoiceData(invoice);
  }
}
