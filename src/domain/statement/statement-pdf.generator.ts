/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
export class StatementPdfGenerator {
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

  public defaultImage: string = 'little-app-logo.png';

  generateHeader(doc: any, params: any) {
    const imagePath = params.imagePath ?? this.defaultImage;
    doc
      .image(imagePath, 50, 45, { width: 50 })
      .fillColor('#444444')
      .fontSize(20)
      .text(params.title ?? 'LITTLE STATEMENT', 110, 60)
      .fontSize(10)
      // .text(invoice.organization.name, 200, 50, { align: 'right' })
      // .text(invoice.organization.address, 200, 65, { align: 'right' })
      // .text(invoice.organization.phoneNumber, 200, 80, { align: 'right' })
      .moveDown();
  }

  generateStatementInformation(
    doc: any,
    wallet: {
      name: string;
      accountNumber: string;
      totalCredits: string;
      totalDebits: string;
      statementDate?: string;
      currentBalance?: string;
    },
  ) {
    if (wallet.currentBalance) {
      doc
        .font('Helvetica-Bold')
        .text('Account:', 50, 130)
        .font('Helvetica')
        .text(wallet.name, 50, 145)
        .font('Helvetica')
        .text('Current Balance:', 300, 130, { align: 'right' })
        .font('Helvetica-Bold')
        .fontSize(16)
        .text(`N${wallet.currentBalance}`, 300, 145, {
          align: 'right',
        })
        .moveDown();
    } else {
      doc
        .font('Helvetica-Bold')
        .text('Account:', 50, 130)
        .font('Helvetica')
        .text(wallet.name, 50, 145)
        .moveDown();
    }

    this.generateHr(doc);

    const customerInformationTop = doc.y - 20;

    doc
      .fontSize(10)
      .text('Account Number:', 50, customerInformationTop + 20)
      .font('Helvetica-Bold')
      .text(wallet.accountNumber, 150, customerInformationTop + 20)
      .font('Helvetica')
      .text('Statement Date:', 50, customerInformationTop + 35)
      .text(
        wallet.statementDate ?? this.formatStatementDate(new Date()),
        150,
        customerInformationTop + 35,
      )
      .text('Total Credits:', 50, customerInformationTop + 50)
      .text('N' + wallet.totalCredits, 150, customerInformationTop + 50)
      .text('Total Debits:', 50, customerInformationTop + 65)
      .text('N' + wallet.totalDebits, 150, customerInformationTop + 65)
      .moveDown();

    this.generateHr(doc);
  }

  generateStatementTable(doc: any, statement: any) {
    let i;
    const statementTableTop = doc.y + 20;

    doc.font('Helvetica-Bold');
    this.generateTableRow(
      doc,
      statementTableTop,
      'S/N',
      'Date',
      'Type',
      'Memo',
      'Amount',
    );
    this.generateHr(doc);
    doc.font('Helvetica');
    doc.moveDown();

    let orderIndex = 0;
    let nextIndexStart = 0;

    for (i = 0; i < statement.items.length; i++) {
      const item: any = statement.items[i];
      const position = statementTableTop + (orderIndex + 1) * 30;
      this.generateTableRow(
        doc,
        position,
        i + 1,
        item.date,
        item.type,
        item.memo,
        `N${item.amount}`,
      );
      this.generateHr(doc);
      if (position >= 700) {
        nextIndexStart = i + 1;
        break;
      } else {
        orderIndex++;
      }
    }

    if (nextIndexStart > 0) {
      this.generateTableForNewPage(doc, nextIndexStart, statement);
    }
  }

  generateTableForNewPage(doc: any, indexStart: number, statement: any) {
    doc.addPage();
    let i;
    const statementTableTop = doc.y;

    doc.font('Helvetica-Bold');
    this.generateTableRow(
      doc,
      statementTableTop,
      'S/N',
      'Date',
      'Type',
      'Memo',
      'Amount',
    );
    this.generateHr(doc);
    doc.font('Helvetica');
    doc.moveDown();

    let orderIndex = 0;
    let nextIndexStart = 0;

    for (i = indexStart; i < statement.items.length; i++) {
      const item: any = statement.items[i];
      const position = statementTableTop + (orderIndex + 1) * 30;
      this.generateTableRow(
        doc,
        position,
        i + 1,
        item.date,
        item.type,
        item.memo,
        `N${item.amount}`,
      );
      this.generateHr(doc);
      if (position >= 700 && statement.items.length - 1 > i) {
        nextIndexStart = i + 1;
        break;
      } else {
        orderIndex++;
      }
    }

    if (nextIndexStart > 0) {
      this.generateTableForNewPage(doc, nextIndexStart, statement);
    }
  }

  generateFooter(doc: any) {
    doc
      .fontSize(10)
      .font('Helvetica-Bold')
      .text('Statement Notes', 50, 780, { align: 'left', width: 500 });
    doc.fontSize(10).text('Thank you for doing business with us', 0, 0, {
      align: 'left',
      width: 500,
    });
  }

  generateTableRow(
    doc: any,
    y: any,
    index: any,
    date: any,
    type: any,
    memo: any,
    amount: any,
  ) {
    doc
      .fontSize(8)
      .text(date, 50, y)
      .text(type, 150, y)
      .text(memo, 200, y, { width: 280, align: 'left' })
      .text(amount, 0, y, { align: 'right' })
      .moveDown();
  }

  generateHr(doc: any, y: any = 0) {
    doc
      .strokeColor('#aaaaaa')
      .lineWidth(1)
      .moveTo(50, doc.y)
      .lineTo(550, doc.y)
      .stroke()
      .moveDown();
  }

  formatCurrency(cents: number) {
    return 'N' + Math.round(cents).toFixed(2);
  }

  formatStatementDate(date: Date) {
    const day = date.getDate();
    const month = date.getMonth();
    const year = date.getFullYear();

    return StatementPdfGenerator.invoiceMonths[month] + ' ' + day + ', ' + year;
  }

  formatDueDate(date: Date) {
    const day = date.getDate();
    const month = date.getMonth();
    const year = date.getFullYear();

    return day + ' ' + StatementPdfGenerator.dueMonths[month] + ', ' + year;
  }
}
