import { Inject } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import RevstackAppInvoiceModel from 'src/core/database/models/revstack-app-invoices';
import RevstackAppPaymentModel from 'src/core/database/models/revstack-app-payment';
import { RevStackAppInvoicesRepository } from 'src/core/database/repositories/revstack/revstack-app-invoices.repo';
import { RevstackAppPaymentRepository } from 'src/core/database/repositories/revstack/revstack-app-payment.repo';
import { PaginationService, IGetQueries } from 'src/core/utils/pagination';
import { InvoiceService } from 'src/domain/invoice/invoice.service';
import { CreatePaymentDto } from './dto/payment.dto';
import { AppInputException } from 'src/core/exceptions';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';

export class RevstackAppPaymentService {
  constructor(
    @Inject(APP_REPOSITORIES.REVSTACK_APP_PAYMENT)
    private paymentRepository: RevstackAppPaymentRepository,
    private readonly paymentPaginationService: PaginationService<RevstackAppPaymentModel>,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_INVOICE)
    private readonly revstackInvoiceRepository: RevStackAppInvoicesRepository,
    private readonly revstackInvoicePaginationService: PaginationService<RevstackAppInvoiceModel>,
    private readonly invoiceService: InvoiceService,
  ) {}
  async create(
    organizationId: string,
    createPaymentDto: CreatePaymentDto,
  ): Promise<RevstackAppPaymentModel> {
    const payment = await this.paymentRepository.create({
      where: {
        ...createPaymentDto,
        organizationId,
      },
    });
    return payment;
  }

  async findAllOrganizationPayment(
    organizationId: string,
    pagination: IGetQueries,
  ) {
    return this.paymentPaginationService.paginate({
      model: RevstackAppPaymentModel,
      where: { organizationId },
      pagination,
    });
  }

  async findPaymentById(id: string) {
    return this.paymentRepository.findOne({
      where: {
        id,
      },
    });
  }

  async update(id: string, updatePaymentDto: Partial<CreatePaymentDto>) {
    const payment = await this.paymentRepository.findOne({
      where: {
        id,
      },
    });
    if (!payment) {
      throw new AppInputException('Payment not found');
    }
    return payment.update(updatePaymentDto);
  }

  async delete(id: string) {
    return this.paymentRepository.destroy({
      where: { id },
    });
  }

  async getVendorPayments(
    organizationId: string,
    vendorId: string,
    pagination: IGetQueries,
  ) {
    const payments = await this.paymentPaginationService.paginate({
      model: RevstackAppPaymentModel,
      where: { organizationId, vendorId },
      pagination,
    });
    return payments;
  }

  async getCustomerPayments(
    organizationId: string,
    customerId: string,
    queryInput: HttpFullQuery,
  ) {
    if (queryInput.filterWithJoin) {
      return await this.paymentRepository
        .query({
          filter: {
            organizationId,
            customerId,
            deletedAt: null,
            ...queryInput.filterWithJoin.filter,
          },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .join(queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.paymentRepository
        .query({
          filter: {
            organizationId,
            customerId,
            deletedAt: null,
            ...queryInput.filter,
          },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .execute();
    }
  }

  async getCustomerGroupPayments(
    organizationId: string,
    groupId: string,
    queryInput: HttpFullQuery,
  ) {
    if (queryInput.filterWithJoin) {
      return await this.paymentRepository
        .query({
          filter: {
            organizationId,
            customerId: groupId,
            deletedAt: null,
            ...queryInput.filterWithJoin.filter,
          },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .join(queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.paymentRepository
        .query({
          filter: {
            organizationId,
            customerId: groupId,
            deletedAt: null,
            ...queryInput.filter,
          },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .execute();
    }
  }
}
