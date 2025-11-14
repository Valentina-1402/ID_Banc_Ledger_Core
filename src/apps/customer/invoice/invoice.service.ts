import { Inject, Injectable } from '@nestjs/common';
import { InvoiceService } from 'src/domain/invoice/invoice.service';
import { CustomerAppService } from '../customer.service';
import { APP_REPOSITORIES } from 'src/core/constants';
import { RevstackAppInvoiceTransactionsRepository } from 'src/core/database/repositories/revstack/revstack-app-invoice-transactions.repo';
import { CardsService } from 'src/domain/cards/cards.service';
import { AppInputException } from 'src/core/exceptions';

@Injectable()
export class CustomerAppInvoiceService {
  constructor(
    @Inject(APP_REPOSITORIES.REVSTACK_APP_INVOICE_TRANSACTIONS)
    private readonly revstackInvoiceTransactionsRepo: RevstackAppInvoiceTransactionsRepository,
    private readonly cardService: CardsService,
    private readonly customerService: CustomerAppService,
    private readonly invoiceService: InvoiceService,
  ) {}

  async getCustomerInvoices(
    customerId: string,
    cardId: string,
    filter: object,
  ) {
    const customer = await this.customerService.getCustomer(customerId);

    const card = await this.cardService.getCardById(cardId, customer.userId);

    if (!card) throw new AppInputException('Card is invalid or does not exist');

    if (card?.organizationId !== customer.organizationId)
      throw new AppInputException('Organization does not tally with the card');

    const option: any = { filter: { ownerId: customer.userId, ...filter } };
    const customerInvoices = await this.invoiceService.getAllInvoice(
      card.organizationId,
      {
        ...option,
      },
    );

    return customerInvoices;
  }

  async getCustomerInvoice(customerId: string, invoiceId: string) {
    const customer = await this.customerService.getCustomer(customerId);

    const options: any = {
      filter: {
        ownerId: customer.userId,
        id: invoiceId,
      },
    };

    const customerInvoice = await this.invoiceService.getAllInvoice(
      customer.organizationId,
      {
        ...options,
      },
    );

    return customerInvoice;
  }

  async getInvoiceTransactions(invoiceId: string) {
    const transactions = await this.revstackInvoiceTransactionsRepo.findAll({
      where: { invoiceId },
    });

    const response = transactions.filter((transaction) => {
      return {
        invoiceId: transaction.invoiceId,
        invoiceNumber: transaction.invoice.invoiceNumber,
        invoiceDate: transaction.invoice.invoiceDate,
        amountPaid: transaction.transaction.amount,
        datePaid: transaction.date,
        invoiceStatus: transaction.invoice.status,
      };
    });

    return response;
  }
}
