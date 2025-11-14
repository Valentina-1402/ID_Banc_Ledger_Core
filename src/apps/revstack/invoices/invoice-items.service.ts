import { Injectable, Inject } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { InvoiceTaxDiscountTypes } from 'src/core/database/models/invoice-tax-discount.model';
import { InvoiceItemsRepository } from 'src/core/database/repositories/invoice/invoice-items.repo';
import { InvoiceRepository } from 'src/core/database/repositories/invoice/invoice.repo';
import RevstackAppOrdersRepository from 'src/core/database/repositories/revstack/revstack-app-orders.repo';
import { AppInputException } from 'src/core/exceptions';
import { CreateInvoiceItemDto } from 'src/domain/invoice/dto/invoice-item.dto';
import { getTaxDiscountObject } from 'src/domain/invoice/services/invoice-item.service';
import { InvoiceTaxDiscountService } from 'src/domain/invoice/services/invoice-tax-discount.service';
import { ProductService } from 'src/domain/product/product.service';

@Injectable()
export class RevstackInvoiceItemService {
  constructor(
    @Inject(APP_REPOSITORIES.INVOICE)
    private readonly invoiceRepo: InvoiceRepository,
    private productService: ProductService,
    @Inject(APP_REPOSITORIES.INVOICE_ITEMS)
    private readonly invoiceItemRepo: InvoiceItemsRepository,
    private readonly invoiceTaxDiscountService: InvoiceTaxDiscountService,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_ORDERS)
    private readonly orderRepo: RevstackAppOrdersRepository,
  ) {}
  async addItemToInvoice(
    invoiceId: string,
    params: CreateInvoiceItemDto,
    org: any,
  ) {
    const invoice = await this.invoiceRepo.findOne({
      where: { id: invoiceId, isDeleted: false },
    });
    if (!invoice) throw new AppInputException('Invoice does not exists.');

    let discount = null,
      tax = null;

    if (params.discountId) {
      discount = await this.invoiceTaxDiscountService.findById(
        params.discountId,
        invoice.organizationId,
      );
      if (discount.type !== InvoiceTaxDiscountTypes.DISCOUNT)
        throw new AppInputException('Invoice Discount ID does not exists.');
    }

    if (params.taxId) {
      tax = await this.invoiceTaxDiscountService.findById(
        params.taxId,
        invoice.organizationId,
      );

      if (tax.type !== InvoiceTaxDiscountTypes.TAX)
        throw new AppInputException('Invoice Tax ID does not exists.');
    }

    const product = await this.productService.getProductById(params.productId);
    if (!product) throw new AppInputException('Product does not exists');
    if (
      product.organizationId != invoice.organizationId &&
      org.id != product.organizationId
    )
      throw new AppInputException(
        'Product does not belong to this organization.',
      );

    const item = await this.invoiceItemRepo.create({
      invoiceId,
      discount: discount != null ? getTaxDiscountObject(discount) : {},
      tax: tax != null ? getTaxDiscountObject(tax) : {},
      itemDetails: params.itemDetails,
      quantity: params.quantity,
      itemRate: params.itemRate,
      productId: params.productId,
      productSnapshot: product,
    });

    // create order history
    await this.orderRepo.create({
      invoiceId,
      organizationId: invoice.organizationId,
      userId: invoice.ownerId,
      customerId: (invoice.issueToInfo as any).id,
      vendorId: product.organizationId,
      productId: params.productId,
      quantity: params.quantity,
      amount: params.itemRate,
      invoiceItemId: item.id,
    });

    return {
      completed: true,
      invoice,
      itemDetails: params.itemDetails,
    };
  }
}
