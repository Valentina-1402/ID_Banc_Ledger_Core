import { Inject, Injectable } from '@nestjs/common';
import { InvoiceTaxDiscountService } from './invoice-tax-discount.service';
import { ProductService } from 'src/domain/product/product.service';
import { APP_REPOSITORIES } from 'src/core/constants';
import { InvoiceItemsRepository } from 'src/core/database/repositories/invoice/invoice-items.repo';
import { InvoiceRepository } from 'src/core/database/repositories/invoice/invoice.repo';
import { AppInputException } from 'src/core/exceptions';
import {
  CreateInvoiceItemDto,
  UpdateInvoiceItemDto,
  DeleteInvoiceItemDto,
} from '../dto/invoice-item.dto';
import InvoiceTaxDiscountModel, {
  InvoiceTaxDiscountTypes,
  InvoiceTaxDiscountValueTypes,
} from 'src/core/database/models/invoice-tax-discount.model';
import { ProductVariantRepository } from 'src/core/database/repositories/product-variant.repo';

export const getTaxDiscountObject = (data: InvoiceTaxDiscountModel) => {
  return {
    id: data.id,
    name: data.name,
    value: data.value,
    type: data.type,
    valueType: data.valueType,
  };
};

@Injectable()
export class InvoiceItemService {
  constructor(
    @Inject(APP_REPOSITORIES.INVOICE)
    private readonly invoiceRepo: InvoiceRepository,
    private productService: ProductService,
    @Inject(APP_REPOSITORIES.INVOICE_ITEMS)
    private readonly invoiceItemRepo: InvoiceItemsRepository,
    private readonly invoiceTaxDiscountService: InvoiceTaxDiscountService,
    @Inject(APP_REPOSITORIES.PRODUCT_VARIANTS)
    protected readonly productVariantRepository: ProductVariantRepository,
  ) {}
  async addItemToInvoice(invoiceId: string, params: CreateInvoiceItemDto) {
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

    const createItem: any = {
      invoiceId,
      discount: discount != null ? getTaxDiscountObject(discount) : {},
      tax: tax != null ? getTaxDiscountObject(tax) : {},
      itemDetails: params.itemDetails,
      quantity: params.quantity,
      itemRate: params.itemRate ?? Number(product.price),
      productId: params.productId,
      productSnapshot: product,
    };

    if (params.variantId) {
      const variant = await this.productVariantRepository.findOne({
        where: {
          id: params.variantId,
          productId: params.productId,
        },
      });
      if (!variant) throw new AppInputException('Variant does not match product');
      createItem.variantId = params.variantId;
      createItem.variantSnapshot = variant;
      createItem.itemRate = Number(variant.price);
    }

    if (product.organizationId != invoice.organizationId)
      throw new AppInputException(
        'Product does not belong to this organization.',
      );

    await this.invoiceItemRepo.create(createItem);

    return {
      completed: true,
      invoice,
      itemDetails: params.itemDetails,
    };
  }

  async updateItemInInvoice(invoiceId: string, params: UpdateInvoiceItemDto) {
    const invoice = await this.invoiceRepo.findOne({
      where: { id: invoiceId, isDeleted: false },
    });
    if (!invoice) throw new AppInputException('Invoice does not exists.');

    const invoiceItem = await this.invoiceItemRepo.findOne({
      where: { invoiceId, id: params.itemId },
    });

    if (!invoiceItem)
      throw new AppInputException('Invoice Item does not exists.');

    let discount: any = invoiceItem.discount,
      tax: any = invoiceItem.tax;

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

    const updateItem: any = {
      discount: params.discountId ? getTaxDiscountObject(discount) : discount,
      tax: params.taxId ? getTaxDiscountObject(tax) : invoiceItem.tax,
      itemDetails: params.itemDetails ?? invoiceItem.itemDetails,
      quantity: params.quantity ?? invoiceItem.quantity,
      itemRate: params.itemRate ?? invoiceItem.itemRate,
      productId: params.productId ?? invoiceItem.productId,
    };

    if (params.productId) {
      const product = await this.productService.getProductById(params.productId);
      if (!product) throw new AppInputException('Product does not exists');

      if (product.organizationId != invoice.organizationId)
        throw new AppInputException(
          'Product does not belong to this organization.',
        );
      updateItem.itemRate = Number(product.price);
      updateItem.productSnapshot = product;
    }

    if (params.variantId) {
      const variant = await this.productVariantRepository.findOne({
        where: {
          id: params.variantId,
          productId: params.productId,
        },
      });
      if (!variant) throw new AppInputException('Variant does not match product');
      updateItem.variantId = params.variantId;
      updateItem.variantSnapshot = variant;
      updateItem.itemRate = Number(variant.price);
    }

    await this.invoiceItemRepo.update(
      updateItem,
      {
        where: { id: invoiceItem.id },
      },
    );

    return {
      completed: true,
      invoice,
      itemDetails: params.itemDetails,
    };
  }

  async deleteInvoiceItemById(params: DeleteInvoiceItemDto) {
    const invoiceItem = await this.invoiceItemRepo.findOne({
      where: {
        id: params.itemId,
        invoiceId: params.invoiceId,
      },
    });
    if (!invoiceItem)
      throw new AppInputException('Invoice item does not exists.');
    await invoiceItem.destroy();
    const invoice = await this.invoiceRepo.findOne({
      where: { id: params.invoiceId, isDeleted: false },
    });
    if (!invoice) throw new AppInputException('Invoice does not exists.');
    return invoice;
  }

  async getInvoiceItems(invoiceId: string) {
    const invoiceItems = await this.invoiceItemRepo.findAll({
      where: {
        invoiceId,
        isDeleted: false,
      },
    });

    if (invoiceItems) {
      return await Promise.all(
        invoiceItems.map(async (item: any) => {
          const tax: any = item.tax.value ?? 0,
            discount: any = item.discount.value ?? 0;

          let subTotal: number = item.itemRate * item.quantity;

          // add discount
          if (discount != 0) {
            let discountValue = 0;

            if (
              item.discount.valueType == InvoiceTaxDiscountValueTypes.PERCENTAGE
            ) {
              discountValue = (discount * subTotal) / 100;
            } else {
              discountValue = discount;
            }

            subTotal -= discountValue;
          }

          // add tax
          if (tax != 0) {
            let taxValue = tax;
            if (item.tax.valueType == InvoiceTaxDiscountValueTypes.PERCENTAGE) {
              taxValue = tax / 100;
              subTotal += subTotal * taxValue;
            } else {
              subTotal += taxValue;
            }
          }

          return {
            id: item.id,
            details: item.itemDetails,
            quantity: item.quantity,
            tax: item.tax,
            discount: item.discount,
            rate: item.itemRate,
            subTotal,
            productSnapshot: item.productSnapshot,
          };
        }),
      );
    }

    return [];
  }
}
