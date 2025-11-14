/* eslint-disable no-case-declarations */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable, Logger } from '@nestjs/common';
import { CreateInvoiceActivityDto } from './dto/create-invoice-activity.dto';
import InvoiceModel from 'src/core/database/models/invoice.model';
import PDFDocument from 'pdfkit';
import fs from 'fs-extra';
import { InvoicePdfGenerator } from './invoice-pdf.generator';
import { APP_REPOSITORIES } from 'src/core/constants';
import { InvoiceActivitiesRepository } from 'src/core/database/repositories/invoice/invoice-activities.repo';
import { InvoiceCommentsRepository } from 'src/core/database/repositories/invoice/invoice-comments.repo';
import { InvoiceItemsRepository } from 'src/core/database/repositories/invoice/invoice-items.repo';
import { InvoiceRepository } from 'src/core/database/repositories/invoice/invoice.repo';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import { OrganizationService } from '../organization/organization.service';
import { UserService } from '../user/user.service';
import {
  InvoiceItemService,
  getTaxDiscountObject,
} from './services/invoice-item.service';
import { AppInputException } from 'src/core/exceptions';
import {
  CreateInvoiceDto,
  CreateInvoiceAndSetRecurringDto,
  UpdateInvoiceDto,
  CreateInvoiceRecurringDto,
  DeleteInvoiceDto,
} from './dto/invoice.dto';
import { InvoiceTaxDiscountService } from './services/invoice-tax-discount.service';
import {
  InvoiceTaxDiscountTypes,
  InvoiceTaxDiscountValueTypes,
} from 'src/core/database/models/invoice-tax-discount.model';
import { PaginationService } from 'src/core/utils/pagination';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';

export enum InvoiceTypes {
  ONE_TIME = 'one time',
  RECURRING = 'recurring',
}

export enum InvoiceStatus {
  PAID = 'paid',
  PENDING = 'pending',
  OVERDUE = 'overdue',
  DRAFT = 'draft',
  CANCELLED = "CANCELLED",
}

export enum CustomerTypes {
  USER = 'user',
  ORGANIZATION = 'organization',
}

export enum InvoiceRepeatPeriods {
  DAY = 'day',
  WEEK = 'week',
  MONTH = 'month',
  YEAR = 'year',
}

@Injectable()
export class InvoiceService {
  private logger = new Logger('InvoiceService');

  private bucketName = 'invoices';
  private readonly bucketStoragePath = 'pdf';

  constructor(
    @Inject(APP_REPOSITORIES.INVOICE)
    private readonly invoiceRepo: InvoiceRepository,
    @Inject(APP_REPOSITORIES.INVOICE_ACTIVITIES)
    private readonly invoiceActivityRepo: InvoiceActivitiesRepository,
    @Inject(APP_REPOSITORIES.INVOICE_COMMENTS)
    private readonly invoiceCommentRepo: InvoiceCommentsRepository,
    @Inject(APP_REPOSITORIES.INVOICE_ITEMS)
    private readonly invoiceItemRepo: InvoiceItemsRepository,
    private readonly organizationService: OrganizationService,
    private readonly userService: UserService,
    private readonly supabaseUploadService: SupabaseFileUploadService,
    private readonly invoiceItemService: InvoiceItemService,
    private readonly invoiceTaxDiscountService: InvoiceTaxDiscountService,
    private readonly invoicePaginationService: PaginationService<InvoiceModel>,
  ) {}

  async createInvoice(params: CreateInvoiceDto, ownerId: string) {
    if (params.items.length == 0)
      throw new AppInputException('Invoice Items cannot be empty.');

    const organization = await this.organizationService.findById(
      params.organizationId,
    );

    if (!organization)
      throw new AppInputException('Organization does not exists.');

    const invoiceNumber = await this.getInvoiceNumber(params.organizationId);

    try {
      let discount = null,
        tax = null;

      if (params.overallDiscountId) {
        discount = await this.invoiceTaxDiscountService.findById(
          params.overallDiscountId,
          params.organizationId,
        );
        if (discount.type !== InvoiceTaxDiscountTypes.DISCOUNT)
          throw new AppInputException('Invoice Discount ID does not exists.');
      }

      if (params.overallTaxId) {
        tax = await this.invoiceTaxDiscountService.findById(
          params.overallTaxId,
          params.organizationId,
        );

        if (tax.type !== InvoiceTaxDiscountTypes.TAX)
          throw new AppInputException('Invoice Tax ID does not exists.');
      }

      const invoiceDate = new Date(params.invoiceDate);
      if (Number.isNaN(invoiceDate.getTime()))
        throw new AppInputException(
          'Invalid Invoice Date. Format should be MM/DD/YYYY',
        );

      const dueDate = new Date(params.dueDate);
      if (Number.isNaN(dueDate.getTime()))
        throw new AppInputException(
          'Invalid Invoice Due Date. Format should be MM/DD/YYYY',
        );

      const createObject: InvoiceModel | any = {
        invoiceNumber,
        appId: params.appId,
        invoiceSubject: params.invoiceSubject,
        invoiceLink: '',
        status: InvoiceStatus.DRAFT,
        invoiceTerm: params.term,
        invoiceDate: invoiceDate.getTime(),
        invoiceDueDate: dueDate.getTime(),
        overallTax: tax != null ? getTaxDiscountObject(tax) : {},
        overallDiscount: discount != null ? getTaxDiscountObject(discount) : {},
        organizationId: params.organizationId,
        invoiceType: InvoiceTypes.ONE_TIME,
        ownerId,
      };

      // check issue_to
      if (params.issueTo) {
        switch (params.issueTo.type.toLowerCase()) {
          case CustomerTypes.ORGANIZATION:
            const org = await this.organizationService.findById(
              params.issueTo.id,
            );
            createObject.issueToId = params.issueTo.id;
            createObject.issueToInfo = {
              id: org?.id,
              name: org?.name,
              phone: org?.phoneNumber,
              address: org?.address,
              email: '',
              type: CustomerTypes.ORGANIZATION,
            };
            createObject.isIssued = true;
            createObject.issueToId = params.issueTo.id;
            createObject.status = InvoiceStatus.PENDING;
            break;

          case CustomerTypes.USER:
            const user = await this.userService.findById(params.issueTo.id);
            createObject.issueToId = params.issueTo.id;
            createObject.issueToInfo = {
              id: user?.id,
              name: user?.lastName + ' ' + user?.firstName,
              phone: user?.phoneNumber,
              address: '',
              email: user?.emailAddress,
              type: CustomerTypes.USER,
            };
            createObject.isIssued = true;
            createObject.issueToId = params.issueTo.id;
            createObject.status = InvoiceStatus.PENDING;
            break;
        }
      }

      const invoice = await this.invoiceRepo.create(createObject);

      await Promise.all(
        params.items.map(async (item) => {
          return await this.invoiceItemService.addItemToInvoice(
            invoice.id,
            item,
          );
        }),
      );

      const findInvoice = await this.findInvoiceById(invoice.id);

      const snapshot = await this.getPrettyInvoiceData(findInvoice);
      findInvoice.invoiceSnapshot = snapshot;
      await findInvoice.save();

      return findInvoice;
    } catch (e) {
      throw new AppInputException(e.message ?? 'Invoice could not be created.');
    }
  }

  async createRecurringInvoice(
    params: CreateInvoiceAndSetRecurringDto,
    ownerId: string,
  ) {
    const invoice = await this.createInvoice(params, ownerId);
    return await this.setInvoiceAsRecurring(invoice, params);
  }

  async updateInvoice(invoiceId: string, params: UpdateInvoiceDto) {
    const invoice = await this.findInvoiceById(invoiceId);
    if (invoice.organizationId != params.organizationId)
      throw new AppInputException(
        'Oragnization mixmatch. Cannot update invoice.',
      );
    let invoiceDate, dueDate;
    try {
      let discount: any = invoice.overallDiscount,
        tax: any = invoice.overallTax;

      if (params.overallDiscountId) {
        discount = await this.invoiceTaxDiscountService.findById(
          params.overallDiscountId,
          params.organizationId,
        );
        if (discount.type !== InvoiceTaxDiscountTypes.DISCOUNT)
          throw new AppInputException('Invoice Discount ID does not exists.');
      }

      if (params.overallTaxId) {
        tax = await this.invoiceTaxDiscountService.findById(
          params.overallTaxId,
          params.organizationId,
        );

        if (tax.type !== InvoiceTaxDiscountTypes.TAX)
          throw new AppInputException('Invoice Tax ID does not exists.');
      }

      if (params.invoiceDate) {
        invoiceDate = new Date(params.invoiceDate);
        if (Number.isNaN(invoiceDate.getTime()))
          throw new AppInputException(
            'Invalid Invoice Date. Format should be MM/DD/YYYY',
          );
      }

      if (params.dueDate) {
        dueDate = new Date(params.dueDate);
        if (Number.isNaN(dueDate.getTime()))
          throw new AppInputException(
            'Invalid Invoice Due Date. Format should be MM/DD/YYYY',
          );
      }

      const updatedInvoiceObject: any = {
        invoiceSubject: params.invoiceSubject ?? invoice.invoiceSubject,
        invoiceTerm: params.term ?? invoice.invoiceTerm,
        invoiceDate: invoiceDate ? invoiceDate.getTime() : invoice.invoiceDate,
        dueDate: dueDate ? dueDate.getTime() : invoice.invoiceDueDate,
        overallTax: params.overallTaxId
          ? getTaxDiscountObject(tax)
          : invoice.overallTax,
        overallDiscountId: params.overallDiscountId
          ? getTaxDiscountObject(discount)
          : invoice.overallDiscount,
        status: params.status ?? invoice.status,
        profileName: params.profileName ?? invoice.profileName,
        neverExpires: params.neverExpires ?? invoice.neverExpires,
        repeatPeriod: params.repeatPeriod ?? invoice.repeatPeriod,
      };

      if (params.issueTo && invoice.status != InvoiceStatus.PAID) {
        switch (params.issueTo.type.toLowerCase()) {
          case CustomerTypes.ORGANIZATION:
            const org = await this.organizationService.findById(
              params.issueTo.id,
            );
            updatedInvoiceObject.issueToId = params.issueTo.id;
            updatedInvoiceObject.issueToInfo = {
              id: org?.id,
              name: org?.name,
              phone: org?.phoneNumber,
              address: org?.address,
              email: '',
              type: CustomerTypes.ORGANIZATION,
            };
            updatedInvoiceObject.isIssued = true;
            updatedInvoiceObject.issueToId = params.issueTo.id;
            updatedInvoiceObject.status = InvoiceStatus.PENDING;
            break;

          case CustomerTypes.USER:
            const user = await this.userService.findById(params.issueTo.id);
            updatedInvoiceObject.issueToId = params.issueTo.id;
            updatedInvoiceObject.issueToInfo = {
              id: user?.id,
              name: user?.lastName + ' ' + user?.firstName,
              phone: user?.phoneNumber,
              address: '',
              email: user?.emailAddress,
              type: CustomerTypes.USER,
            };
            updatedInvoiceObject.isIssued = true;
            updatedInvoiceObject.issueToId = params.issueTo.id;
            updatedInvoiceObject.status = InvoiceStatus.PENDING;
            break;
        }
      }

      if (params.repeatEvery) {
        if (params.repeatEvery <= 0) {
          throw new AppInputException(
            'Cannot repeat invoice with the value in repeatEvery',
          );
        }
        updatedInvoiceObject.repeatEvery = params.repeatEvery;
        updatedInvoiceObject.invoiceType = InvoiceTypes.RECURRING;
      }

      if (params.recurringStartsDate) {
        const recurringStartsDate = new Date(params.recurringStartsDate);
        if (Number.isNaN(recurringStartsDate.getTime()))
          throw new AppInputException(
            'Invalid Start Date. Format should be MM/DD/YYYY',
          );
        updatedInvoiceObject.recurringStartsOnDate =
          recurringStartsDate.getTime();
        updatedInvoiceObject.invoiceType = InvoiceTypes.RECURRING;
      }

      if (params.recurringEndDate) {
        const recurringEndDate = new Date(params.recurringEndDate);
        if (Number.isNaN(recurringEndDate.getTime()))
          throw new AppInputException(
            'Invalid End Date. Format should be MM/DD/YYYY',
          );
        updatedInvoiceObject.recurringStartsOnDate = recurringEndDate.getTime();
        updatedInvoiceObject.invoiceType = InvoiceTypes.RECURRING;
      }

      await this.invoiceRepo.update(updatedInvoiceObject, {
        where: { id: invoice.id },
      });

      if (params.items && (params.items.length > 0 && invoice.status !== InvoiceStatus.PAID)) {
        // delete initials
        await this.invoiceItemRepo.destroy({
          where: {
            invoiceId: invoice.id,
          },
        });

        await Promise.all(
          params.items.map(async (item) => {
            return await this.invoiceItemService.addItemToInvoice(
              invoice.id,
              item,
            );
          }),
        );
      }

      const findInvoice = await this.findInvoiceById(invoice.id);

      const snapshot = await this.getPrettyInvoiceData(findInvoice);
      findInvoice.invoiceSnapshot = snapshot;
      await findInvoice.save();

      return findInvoice;
    } catch (e) {
      console.log(e);
      throw new AppInputException('Invoice could not be updated.');
    }
  }

  async getInvoiceNumber(organizationId: string) {
    try {
      const organization = await this.organizationService.findById(
        organizationId,
      );
      if (!organization)
        throw new AppInputException('Organization does not exists.');

      const lastInvoice = await this.invoiceRepo.findOne({
        where: { organizationId },
        order: [['createdAt', 'DESC']],
      });

      let nextNumber = 1;

      if (lastInvoice) {
        nextNumber = Number(lastInvoice.invoiceNumber.split('-')[1]) + 1;
      }

      const ID =
        organization.id.split('-')[1] +
        '-' +
        (nextNumber < 10 ? '0' + nextNumber : nextNumber);
      return ID.toUpperCase();
    } catch (e) {
      console.log(e);
      return '';
    }
  }

  async findInvoiceLinkById(invoiceId: string) {
    const invoice = await this.findInvoiceById(invoiceId);
    return await this.generatePdfAndUpload(invoice);
  }

  private async setInvoiceAsRecurring(
    invoice: InvoiceModel,
    params: CreateInvoiceRecurringDto,
  ) {
    if (params.repeatEvery <= 0)
      throw new AppInputException(
        'Cannot repeat invoice with the value in repeatEvery',
      );

    const startDate = new Date(params.recurringStartsDate);
    if (Number.isNaN(startDate.getTime()))
      throw new AppInputException(
        'Invalid Start Date. Format should be MM/DD/YYYY',
      );

    const endDate = new Date(params.recurringEndDate);
    if (Number.isNaN(endDate.getTime()))
      throw new AppInputException(
        'Invalid End Date. Format should be MM/DD/YYYY',
      );

    if (invoice.invoiceType == InvoiceTypes.RECURRING)
      throw new AppInputException('Invoice already set to recurring.');

    await this.invoiceRepo.update(
      {
        profileName: params.profileName,
        neverExpires: params.neverExpires,
        recurringStartsOnDate: startDate.getTime(),
        recurringEndOnDate: endDate.getTime(),
        repeatEvery: Number(params.repeatEvery),
        repeatPeriod: params.repeatPeriod,
        invoiceType: InvoiceTypes.RECURRING,
      },
      {
        where: { id: invoice.id },
      },
    );

    return await this.findInvoiceById(invoice.id);
  }

  async findInvoiceById(invoiceId: string) {
    const invoice = await this.invoiceRepo.findOne({
      where: { id: invoiceId, isDeleted: false },
    });
    if (!invoice) throw new AppInputException('Invoice does not exists.');
    return invoice;
  }

  async deleteInvoiceById(params: DeleteInvoiceDto) {
    const invoice = await this.findInvoiceById(params.InvoiceId);
    if (invoice.organizationId !== params.organizationId)
      throw new AppInputException(
        'organization mixmatch. Cannot delete invoice',
      );

    await invoice.destroy();

    return {
      invoice,
      completed: true,
    };
  }

  async getAllInvoice(
    organizationId: string,
    queryInput: HttpFullQuery | any = {},
  ) {
    const conditions: any = { isDeleted: false };
    if (organizationId != '') conditions.organizationId = organizationId;

    let response: any = {};
    console.log(queryInput);
    console.log({
      ...conditions,
      // ...queryInput.filterWithJoin.filter,
    });

    if (queryInput.filterWithJoin) {
      response = await this.invoiceRepo
        .query({
          filter: {
            ...conditions,
            ...queryInput.filterWithJoin.filter,
          },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .join(queryInput.filterWithJoin)
        .execute();
    } else {
      response = await this.invoiceRepo
        .query({
          filter: { ...conditions, ...queryInput?.filter },
          pageNumber: queryInput.pageNumber ?? 1,
          pageSize: queryInput.pageSize ?? 100,
          order: queryInput.order ?? 'NEWEST_FIRST',
        })
        .execute();
    }

    if (response.vector > 0) {
      response.list = await Promise.all(
        response.list.map(async (row: any) => {
          const record: any = row;
          record.data = await this.getPrettyInvoiceData(record.data);
          return record.data;
        }),
      );
    }

    return response;
  }

  async getPrettyInvoiceData(invoice: InvoiceModel) {
    const items = await this.invoiceItemService.getInvoiceItems(invoice.id);

    const invoiceDate = new Date();
    invoiceDate.setTime(invoice.invoiceDate);

    const dueDate = new Date();
    dueDate.setTime(invoice.invoiceDueDate);

    const organization = await this.organizationService.findById(
      invoice.organizationId,
    );

    const user = await this.userService.findById(invoice.ownerId);

    const invoiceComments = await this.invoiceCommentRepo.findAll({
      where: { invoiceId: invoice.id, isDeleted: false },
    });

    const overallTax: any = invoice.overallTax,
      overallDiscount: any = invoice.overallDiscount;

    const response: any = {
      id: invoice.id,
      appId: invoice.appId,
      invoiceType: invoice.invoiceType,
      status: invoice.status,
      owner: {
        id: user?.id,
        firstName: user?.firstName,
        middleName: user?.middleName,
        lastName: user?.lastName,
        gender: user?.sex,
        phone: user?.phoneNumber,
        email: user?.emailAddress,
      },
      customer: invoice.issueToInfo,
      issueToInfo: invoice.issueToInfo,
      organization,
      isIssued: invoice.isIssued,
      invoiceNumber: invoice.invoiceNumber,
      invoiceSubject: invoice.invoiceSubject,
      invoiceDate: invoiceDate,
      dueDate: dueDate,
      invoiceTerm: invoice.invoiceTerm,
      overallTax: invoice.overallTax,
      overallDiscount: invoice.overallDiscount,
      items,
      profileName: invoice.profileName,
      neverExpires: invoice.neverExpires,
      recurringStartsOnDate: invoice.recurringStartsOnDate,
      recurringEndOnDate: invoice.recurringEndOnDate,
      repeatEvery: invoice.repeatEvery,
      repeatPeriod: invoice.repeatPeriod,
      comments: invoiceComments.map((comment) => {
        return {
          id: comment.id,
          comment: comment.comment,
        };
      }),
      tax: 0,
    };

    if (items.length > 0) {
      let subTotal = 0,
        total = 0,
        tax = 0,
        discount = 0;

      items.forEach((item) => {
        subTotal += item.subTotal;
      });

      if (overallTax != 0 && overallTax.taxValue) {
        tax = overallTax.taxValue / 100;
      }

      if (overallDiscount.value && overallDiscount.value != 0) {
        if (
          overallDiscount.valueType == InvoiceTaxDiscountValueTypes.PERCENTAGE
        ) {
          discount = (overallDiscount.value * subTotal) / 100;
        } else {
          discount = overallDiscount.value;
        }
      }

      if (overallTax.value && overallTax.value != 0) {
        if (overallTax.valueType == InvoiceTaxDiscountValueTypes.PERCENTAGE) {
          tax = overallTax.value / 100;
          response.tax = subTotal * tax;
        } else {
          tax = overallTax.value;
          response.tax = subTotal + tax;
        }
      }

      total = subTotal - discount;

      response.total = total + response.tax;
      response.subTotal = subTotal;
      response.discount = discount;
    }

    return response;
  }

  async getPayableInvoices(issueId: string) {
    const invoices = await this.invoiceRepo.findAll({
      where: { issueToId: issueId, isDeleted: false },
    });

    if (!invoices) return [];

    return Promise.all(
      invoices.map(async (invoice) => {
        const lineInvoice = await this.findInvoiceById(invoice.id);
        return await this.getPrettyInvoiceData(lineInvoice);
      }),
    );
  }

  async addInvoiceActivity(activity: CreateInvoiceActivityDto) {
    const user = await this.userService.findById(activity.userId);
    if (!user)
      throw new AppInputException(
        'User does not exists. Cannot log invoice activity.',
      );
    const invoice = await this.invoiceRepo.findByPk(activity.invoiceId);
    if (!invoice)
      throw new AppInputException(
        'Invoice does not exists. Cannot log invoice activity.',
      );

    await this.invoiceActivityRepo.create({
      invoiceId: activity.invoiceId,
      activity: activity.activity,
      userId: activity.userId,
    });

    return true;
  }

  async getInvoiceActivities(invoiceId: string) {
    const activities = await this.invoiceActivityRepo.findAll({
      where: {
        invoiceId,
      },
    });

    if (!activities) return [];

    return activities;
  }

  async generatePdfAndUpload(
    invoice: InvoiceModel,
    option: { upload?: boolean; prefix?: string } = {},
  ) {
    try {
      const record = await this.getPrettyInvoiceData(invoice);
      const prefix = option.prefix ? `${option.prefix}_` : '';
      const invoiceFileName = prefix + Date.now() + '_invoice.pdf';

      // create a document and pipe to a blob
      const doc = new PDFDocument({ size: 'A4' });
      doc.pipe(fs.createWriteStream(invoiceFileName));
      const genrator = new InvoicePdfGenerator();
      genrator.generateHeader(doc, record);
      genrator.generateCustomerInformation(doc, record);
      genrator.generateInvoiceTable(doc, record);
      // genrator.generateFooter(doc);
      doc.end();

      const upload = option.upload ?? true;

      if (upload) {
        const clientInstance = this.supabaseUploadService.getClientInstance();
        
        if (invoice.invoiceLink != '') {
          // delete previous
          await clientInstance.storage
            .from(this.bucketName)
            .remove([invoice.invoiceLink]);
        }

        // const fileContent = await fs.readFile(invoiceFileName);

        this.logger.debug(
          `Started upload process to bucket called "${this.bucketName}"`,
        );
        const upload: any = await this.supabaseUploadService.uploadFile({
          bucketName: this.bucketName,
          contentType: 'application/pdf',
          fileExtension: 'pdf',
          filePath: invoiceFileName,
          storagePath: this.bucketStoragePath,
          option: { download: true },
        });

        if (upload.url !== null) {
          this.logger.debug('Completed upload process to bucket');

          await fs.unlink(invoiceFileName);
          await this.invoiceRepo.update(
            {
              invoiceLink: upload.url,
            },
            {
              where: {
                id: invoice.id,
              },
            },
          );
          return upload.url;
        } else {
          this.logger.debug('Upload process failed.');
          this.logger.error(upload.error);
          await fs.unlink(invoiceFileName);
        }
      } else {
        return invoiceFileName;
      }
    } catch (e) {
      this.logger.error(e.message);
      throw new AppInputException('Could not generate invoice link');
    }
  }

  async getOrganizationInvoiceSummary(organizationId: string) {
    const paidInvoicesCount = await this.invoiceRepo.count({
      where: { organizationId, status: InvoiceStatus.PAID },
    });
    const pendingInvoicesCount = await this.invoiceRepo.count({
      where: { organizationId, status: InvoiceStatus.PENDING },
    });
    const overdueInvoicesCount = await this.invoiceRepo.count({
      where: { organizationId, status: InvoiceStatus.OVERDUE },
    });
    const draftInvoicesCount = await this.invoiceRepo.count({
      where: { organizationId, status: InvoiceStatus.DRAFT },
    });
    const issuedInvoicesCount = await this.invoiceRepo.count({
      where: { organizationId, isIssued: true },
    });

    // const totalAmountOnInvoicesIssued = await this.invoiceRepo.findAll({
    //   attributes: [
    //     'organization_id',
    //     [
    //       Sequelize.fn('sum', Sequelize.col('invoiceItems.item_rate')),
    //       'total_amount',
    //     ],
    //   ],
    //   include: [
    //     {
    //       model: InvoiceItemsModel,
    //       as: 'invoiceItems', // adjust with your actual association alias
    //       attributes: [], // we only want to aggregate, so no need to select anything from the child model
    //     },
    //   ],
    //   where: { organizationId, isIssued: true },
    //   group: ['organization_id', 'InvoiceModel.id'],
    // });

    // const totalAmountOnPaidInvoices = await this.invoiceRepo.findAll({
    //   where: { organizationId, status: InvoiceStatus.DRAFT },
    //   group: ['organization_id', 'InvoiceModel.id'],
    //   attributes: [
    //     'organization_id',
    //     [
    //       Sequelize.fn('sum', Sequelize.col('invoiceItems.item_rate')),
    //       'total_amount',
    //     ],
    //   ],
    //   include: [
    //     {
    //       model: InvoiceItemsModel,
    //       as: 'invoiceItems', // adjust with your actual association alias
    //       attributes: [], // we only want to aggregate, so no need to select anything from the child model
    //     },
    //   ],
    // });
    return {
      paidInvoicesCount,
      pendingInvoicesCount,
      overdueInvoicesCount,
      draftInvoicesCount,
      issuedInvoicesCount,
      totalAmountOnInvoicesIssued: 0,
      totalAmountOnPaidInvoices: 0,
    };
  }
}
