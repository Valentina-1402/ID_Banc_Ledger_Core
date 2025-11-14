import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { InvoiceCommentsRepository } from 'src/core/database/repositories/invoice/invoice-comments.repo';
import { InvoiceRepository } from 'src/core/database/repositories/invoice/invoice.repo';
import { AppInputException } from 'src/core/exceptions';
import {
  AddCommentToInvoiceDto,
  DeleteCommentDto,
} from '../dto/invoice-comment.dto';

@Injectable()
export class InvoiceCommentService {
  constructor(
    @Inject(APP_REPOSITORIES.INVOICE)
    private readonly invoiceRepo: InvoiceRepository,
    @Inject(APP_REPOSITORIES.INVOICE_COMMENTS)
    private readonly invoiceCommentRepo: InvoiceCommentsRepository,
  ) {}
  async addCommentToInvoice(params: AddCommentToInvoiceDto) {
    const invoice = await this.invoiceRepo.findOne({
      where: { id: params.invoiceId, isDeleted: false },
    });
    if (!invoice) throw new AppInputException('Invoice does not exists.');

    await this.invoiceCommentRepo.create({
      invoiceId: params.invoiceId,
      comment: params.comment,
    });

    return {
      completed: true,
      invoice,
      comment: params.comment,
    };
  }

  async removeCommentFromInvoice(params: DeleteCommentDto) {
    const comment = await this.invoiceCommentRepo.findOne({
      where: {
        id: params.commentId,
        invoiceId: params.invoiceId,
      },
    });
    console.log(comment);
    if (!comment) throw new AppInputException('Comment does not exists.');

    await this.invoiceCommentRepo.destroy(
      // {
      //   isDeleted: true,
      // },
      {
        where: {
          id: params.commentId,
        },
      },
    );

    const invoice = await this.invoiceRepo.findOne({
      where: { id: params.invoiceId, isDeleted: false },
    });
    if (!invoice) throw new AppInputException('Invoice does not exists.');

    return {
      completed: true,
      invoice,
      comment: comment.comment,
    };
  }
}
