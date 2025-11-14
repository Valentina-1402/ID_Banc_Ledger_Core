/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  InvoiceItemResponse,
  InvoiceResponse,
} from 'src/core/http/responses/models/invoice.response';
import { InvoiceTaxDiscountTypes } from './services/invoice-tax-discount.service';

export class InvoicePdfGenerator {
  static invoiceMonths = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  static dueMonths = [
    'January',
    'Feburary',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  generateHeader(doc: any, invoice: InvoiceResponse) {
    doc
      .image('invoice-icon.png', 50, 45, { width: 50 })
      .fillColor('#444444')
      .fontSize(20)
      .text('INVOICE', 110, 60)
      .fontSize(10)
      .text(invoice.organization.name, 200, 50, { align: 'right' })
      .text(invoice.organization.address, 200, 65, { align: 'right' })
      .text(invoice.organization.phoneNumber, 200, 80, { align: 'right' })
      .moveDown();
  }

  generateCustomerInformation(doc: any, invoice: InvoiceResponse) {
    doc
      .font('Helvetica-Bold')
      .text('Bill To:', 50, 130)
      .font('Helvetica')
      .text(invoice.customer.name, 50, 145)
      .font('Helvetica')
      .text('Balance Due:', 300, 130, { align: 'right' })
      .font('Helvetica-Bold')
      .fontSize(16)
      .text(this.formatCurrency(invoice.total), 300, 145, { align: 'right' });

    this.generateHr(doc, 185);

    const customerInformationTop = 200;

    doc
      .fontSize(10)
      .text('Invoice Number:', 50, customerInformationTop)
      .font('Helvetica-Bold')
      .text(invoice.invoiceNumber, 150, customerInformationTop)
      .font('Helvetica')
      .text('Invoice Date:', 50, customerInformationTop + 15)
      .text(
        this.formatInvoiceDate(new Date(invoice.invoiceDate)),
        150,
        customerInformationTop + 15,
      )
      .text('Due Date:', 50, customerInformationTop + 30)
      .text(
        this.formatDueDate(new Date(invoice.dueDate)),
        150,
        customerInformationTop + 30,
      )
      .text('Subject:', 50, customerInformationTop + 45)
      .text(invoice.subject, 150, customerInformationTop + 45)
      .text('Payment Terms:', 50, customerInformationTop + 60)
      .text(invoice.invoiceTerm, 150, customerInformationTop + 60)
      .moveDown();

    this.generateHr(doc, 285);
  }

  generateInvoiceTable(doc: any, invoice: InvoiceResponse) {
    let i;
    const invoiceTableTop = 330;

    doc.font('Helvetica-Bold');
    this.generateTableRow(
      doc,
      invoiceTableTop,
      '#',
      'Item & Description',
      'Quantity',
      'Amount',
    );
    this.generateHr(doc, invoiceTableTop + 20);
    doc.font('Helvetica');

    for (i = 0; i < invoice.items.length; i++) {
      const item: InvoiceItemResponse = invoice.items[i];
      const position = invoiceTableTop + (i + 1) * 30;
      this.generateTableRow(
        doc,
        position,
        i + 1,
        item.details,
        item.quantity,
        this.formatCurrency(item.subTotal),
      );

      this.generateHr(doc, position + 20);
    }

    const subtotalPosition = invoiceTableTop + (i + 1) * 30;
    this.generateTableRow(
      doc,
      subtotalPosition,
      '',
      '',
      'Sub Total',
      this.formatCurrency(invoice.subTotal),
    );

    const discountPosition = subtotalPosition + 20;
    const discountValue = invoice.overallDiscount.value ?? 0;
    this.generateTableRow(
      doc,
      discountPosition,
      '',
      '',
      'Discount ' +
        (discountValue > 0
          ? invoice.overallDiscount.valueType ==
            InvoiceTaxDiscountTypes.PERCENTAGE
            ? '( ' + discountValue + '% )'
            : ''
          : '') +
        '',
      this.formatCurrency(invoice.discount),
    );

    const taxPosition = discountPosition + 20;
    const taxValue = invoice.overallTax.value ?? 0;
    this.generateTableRow(
      doc,
      taxPosition,
      '',
      '',
      'Custom Tax ' +
        (taxValue > 0
          ? invoice.overallTax.valueType == InvoiceTaxDiscountTypes.PERCENTAGE
            ? '( ' + taxValue + '% )'
            : ''
          : '') +
        '',
      this.formatCurrency(invoice.tax),
    );

    const totalPosition = taxPosition + 20;
    doc.font('Helvetica-Bold');
    this.generateTableRow(
      doc,
      totalPosition,
      '',
      '',
      'Total',
      this.formatCurrency(invoice.total),
    );

    doc.font('Helvetica');
  }

  generateFooter(doc: any) {
    doc
      .fontSize(10)
      .font('Helvetica-Bold')
      .text('Invoice Notes', 50, 780, { align: 'left', width: 500 });
    doc.fontSize(10).text('Thank you for doing business with us', 0, 0, {
      align: 'left',
      width: 500,
    });
  }

  generateTableRow(
    doc: any,
    y: any,
    item: any,
    description: any,
    quantity: any,
    lineTotal: any,
  ) {
    doc
      .fontSize(10)
      .text(item, 50, y)
      .text(description, 150, y)
      .text(quantity, 280, y, { width: 90, align: 'right' })
      .text(lineTotal, 0, y, { align: 'right' });
  }

  generateHr(doc: any, y: any) {
    doc
      .strokeColor('#aaaaaa')
      .lineWidth(1)
      .moveTo(50, y)
      .lineTo(550, y)
      .stroke();
  }

  formatCurrency(cents: number) {
    return 'N' + Math.round(cents).toFixed(2);
  }

  formatInvoiceDate(date: Date) {
    const day = date.getDate();
    const month = date.getMonth();
    const year = date.getFullYear();

    return InvoicePdfGenerator.invoiceMonths[month] + ' ' + day + ', ' + year;
  }

  formatDueDate(date: Date) {
    const day = date.getDate();
    const month = date.getMonth();
    const year = date.getFullYear();

    return day + ' ' + InvoicePdfGenerator.dueMonths[month] + ', ' + year;
  }
}
