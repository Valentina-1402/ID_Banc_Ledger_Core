import {
  CustomerTypes,
  InvoiceRepeatPeriods,
  InvoiceService,
  InvoiceStatus,
  InvoiceTypes,
} from 'src/domain/invoice/invoice.service';
import { RevstackOrganizationService } from '../organization/organization.service';
import {
  DeleteInvoiceDto,
  UpdateInvoiceDto,
} from 'src/domain/invoice/dto/invoice.dto';
import { AppInputException } from 'src/core/exceptions';
import { RevstackUserService } from '../user/user.service';
import { InvoiceTaxDiscountService } from 'src/domain/invoice/services/invoice-tax-discount.service';
import { UpdateTaxDiscountDto } from 'src/domain/invoice/dto/invoice-tax-discount.dto';
import {
  CreateInvoiceItemDto,
  DeleteInvoiceItemDto,
  UpdateInvoiceItemDto,
} from 'src/domain/invoice/dto/invoice-item.dto';
import {
  InvoiceItemService,
  getTaxDiscountObject,
} from 'src/domain/invoice/services/invoice-item.service';
import { InvoiceCommentService } from 'src/domain/invoice/services/invoice-comment.service';
import {
  AddCommentToInvoiceDto,
  DeleteCommentDto,
} from 'src/domain/invoice/dto/invoice-comment.dto';
import { APP_REPOSITORIES } from 'src/core/constants';
import { Inject, Logger } from '@nestjs/common';
import { RevStackAppInvoicesRepository } from 'src/core/database/repositories/revstack/revstack-app-invoices.repo';
import {
  CreateRevstackInvoiceDTO,
  CreateRevstackRecurringInvoiceDTO,
} from './dto/index.dto';
import InvoiceModel from 'src/core/database/models/invoice.model';
import RevstackAppInvoiceModel from 'src/core/database/models/revstack-app-invoices';
import { IGetQueries, PaginationService } from 'src/core/utils/pagination';
import {
  InvoiceTaxDiscountTypes,
  InvoiceTaxDiscountValueTypes,
} from 'src/core/database/models/invoice-tax-discount.model';
import { InvoiceRepository } from 'src/core/database/repositories/invoice/invoice.repo';
import { RevstackInvoiceItemService } from './invoice-items.service';
import { InvoiceTaxDiscountRepository } from 'src/core/database/repositories/invoice/invoice-tax-discount.repo';
import { InvoiceActivitiesRepository } from 'src/core/database/repositories/invoice/invoice-activities.repo';
import { CreateInvoiceActivityDto } from 'src/domain/invoice/dto/create-invoice-activity.dto';
import { InvoiceItemsRepository } from 'src/core/database/repositories/invoice/invoice-items.repo';
import { ProductService } from 'src/domain/product/product.service';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import fs from 'fs-extra';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import PDFDocument from 'pdfkit';
import { InvoiceCommentsRepository } from 'src/core/database/repositories/invoice/invoice-comments.repo';
import { InvoicePdfGenerator } from 'src/domain/invoice/invoice-pdf.generator';

export class RevstackInvoiceService {
  private logger = new Logger('InvoiceService');
  private bucketName = 'invoices';
  constructor(
    @Inject(APP_REPOSITORIES.INVOICE)
    private readonly invoiceRepo: InvoiceRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_INVOICE)
    private readonly revstackInvoiceRepository: RevStackAppInvoicesRepository,
    @Inject(APP_REPOSITORIES.INVOICE_ITEMS)
    private readonly invoiceItemRepo: InvoiceItemsRepository,
    private readonly invoiceService: InvoiceService,
    private readonly revstackOrganization: RevstackOrganizationService,
    private readonly revstackUserService: RevstackUserService,
    private readonly invoiceTaxDiscountService: InvoiceTaxDiscountService,
    private readonly invoiceItemService: InvoiceItemService,
    private readonly revstackInvoiceItemService: RevstackInvoiceItemService,
    private readonly invoiceCommentService: InvoiceCommentService,
    private readonly restackInvoicePaginationService: PaginationService<RevstackAppInvoiceModel>,
    @Inject(APP_REPOSITORIES.INVOICE_TAX_DISCOUNT)
    private readonly taxDiscountRepo: InvoiceTaxDiscountRepository,
    @Inject(APP_REPOSITORIES.INVOICE_ACTIVITIES)
    private readonly invoiceActivityRepo: InvoiceActivitiesRepository,
    private productService: ProductService,
    private readonly supabaseUploadService: SupabaseFileUploadService,
    @Inject(APP_REPOSITORIES.INVOICE_COMMENTS)
    private readonly invoiceCommentRepo: InvoiceCommentsRepository,
  ) {}

  async createInvoice(invoiceData: CreateRevstackInvoiceDTO) {
    const organization = await this.findRevstackOrgById(
      invoiceData.organizationId,
    );
    const user = await this.revstackUserService.findRevstackUserById(
      organization.revstackUserId,
    );
    if (!user) throw new AppInputException('User does not exist');
    const invoice = await this.createRevstackInvoice(
      {
        ...invoiceData,
        issueTo: {
          type: invoiceData.issueTo?.type || '',
          id:
            invoiceData.issueTo?.type === CustomerTypes.USER
              ? invoiceData.issueTo?.id
              : organization.organizationId,
        },
        organizationId: organization.id,
      },
      // user.id,
    );

    await this.addInvoiceActivity({
      invoiceId: invoice.id,
      activity: 'Invoice was created',
      userId: invoice.ownerId,
    });
    await this.revstackInvoiceRepository.create({
      revstackUserId: organization.revstackUserId,
      revstackOrganizationId: invoiceData.organizationId,
      organizationId: organization.organizationId,
      userId: user.id,
      customerId: invoiceData.customerId,
      vendorId: invoiceData.vendorId,
      invoiceId: invoice.id,
    });
    return await this.invoiceService.getPrettyInvoiceData(invoice);
  }

  async createRevstackInvoice(invoiceData: CreateRevstackInvoiceDTO) {
    if (invoiceData.items.length == 0)
      throw new AppInputException('Invoice Items cannot be empty.');
    const organization = await this.findRevstackOrgById(
      invoiceData.organizationId,
    );
    if (!organization)
      throw new AppInputException('Organization does not exist');
    const invoiceNumber = await this.getInvoiceNumber(
      invoiceData.organizationId,
    );
    try {
      let discount = null,
        tax = null;

      if (invoiceData.overallDiscountId) {
        discount = await this.invoiceTaxDiscountService.findById(
          invoiceData.overallDiscountId,
          organization.id,
        );
        if (discount.type !== InvoiceTaxDiscountTypes.DISCOUNT)
          throw new AppInputException('Invalid discount type');
      }

      if (invoiceData.overallTaxId) {
        tax = await this.invoiceTaxDiscountService.findById(
          invoiceData.overallTaxId,
          organization.id,
        );
        if (tax.type !== InvoiceTaxDiscountTypes.TAX)
          throw new AppInputException('Invalid tax type');
      }

      const invoiceDate = new Date(invoiceData.invoiceDate);
      if (Number.isNaN(invoiceDate.getTime()))
        throw new AppInputException(
          'Invalid invoice date. Format should be MM/DD/YYYY',
        );

      const dueDate = new Date(invoiceData.dueDate);
      if (Number.isNaN(dueDate.getTime()))
        throw new AppInputException(
          'Invalid due date. Format should be MM/DD/YYYY',
        );

      const invoiceObject: InvoiceModel | any = {
        invoiceNumber,
        appId: invoiceData.appId,
        invoiceSubject: invoiceData.invoiceSubject,
        invoiceLink: '',
        status: InvoiceStatus.DRAFT,
        invoiceTerm: invoiceData.term,
        invoiceDate: invoiceDate.getTime(),
        invoiceDueDate: dueDate.getTime(),
        overallTax: tax != null ? getTaxDiscountObject(tax) : {},
        overallDiscount: discount != null ? getTaxDiscountObject(discount) : {},
        organizationId: invoiceData.organizationId,
        invoiceType: InvoiceTypes.ONE_TIME,
        ownerId: organization.revstackUserId,
      };

      if (invoiceData.issueTo) {
        switch (invoiceData.issueTo.type.toLowerCase()) {
          case CustomerTypes.USER:
            const user =
              await this.revstackUserService.findUserByRevstackUserId(
                invoiceData.issueTo.id,
              );
            if (!user) throw new AppInputException('User does not exist');
            invoiceObject.issueToId = invoiceData.issueTo.id;

            invoiceObject.issueToInfo = {
              id: user.id,
              email: user.emailAddress,
              name: user?.lastName + ' ' + user?.firstName,
              phone: user.phoneNumber,
              address: '',
              type: CustomerTypes.USER,
            };
            break;
          case CustomerTypes.ORGANIZATION:
            const organization =
              await this.revstackOrganization.findRevstackOrgById(
                invoiceData.issueTo.id,
              );
            invoiceObject.issueTo = {
              id: organization?.id,
              name: organization?.organization.name,
              phone: organization?.organization.phone,
              address: organization?.organization.address,
              email: organization?.organization.email,
              type: CustomerTypes.ORGANIZATION,
            };
            break;
          default:
            throw new AppInputException('Invalid issue to type');
        }
      }
      const invoice = await this.invoiceRepo.create(invoiceObject);

      await Promise.all(
        invoiceData.items.map(async (item) => {
          await this.revstackInvoiceItemService.addItemToInvoice(
            invoice.id,
            item,
            organization,
          );
        }),
      );
      return await this.invoiceService.findInvoiceById(invoice.id);
    } catch (error) {
      throw new AppInputException(
        error.message ?? 'Invoice could not be created.',
      );
    }
  }

  async addInvoiceActivity(activity: CreateInvoiceActivityDto) {
    // console.log('activity', activity);
    // const user = await this.revstackUserService.findById(activity.userId);
    // if (!user)
    //   throw new AppInputException(
    //     'User does not exists. Cannot log invoice activity.',
    //   );
    // const invoice = await this.invoiceRepo.findByPk(activity.invoiceId);
    // if (!invoice)
    //   throw new AppInputException(
    //     'Invoice does not exists. Cannot log invoice activity.',
    //   );

    await this.invoiceActivityRepo.create({
      invoiceId: activity.invoiceId,
      activity: activity.activity,
      userId: activity.userId,
    });

    return true;
  }

  async getInvoiceNumber(organizationId: string) {
    try {
      const organization = await this.findRevstackOrgById(organizationId);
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

  async getInvoiceById(invoiceId: string) {
    const invoice = await this.invoiceService.findInvoiceById(invoiceId);
    return await this.invoiceService.getPrettyInvoiceData(invoice);
  }

  async getOrganizationInvoices(
    organizationId: string,
    queryInput: HttpFullQuery | any = {},
    groupId?: string,
  ) {
    return await this.getAllInvoice(organizationId, queryInput, groupId);
  }

  async getAllInvoice(
    organizationId: string,
    queryInput: HttpFullQuery | any = {},
    groupId?: string,
  ) {
    const conditions: any = { deletedAt: null };
    if (organizationId) {
      conditions.organizationId = organizationId;
    }
    if (groupId) {
      conditions.groupId = groupId;
    }

    let response: any = {};

    if (queryInput.filterWithJoin) {
      response = await this.revstackInvoiceRepository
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
      response = await this.revstackInvoiceRepository
        .query({
          filter: { ...conditions, ...queryInput.filter },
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
          record.data = await this.invoiceService.getPrettyInvoiceData(
            record.data,
          );
          return record.data;
        }),
      );
    }
    return response;
  }

  async updateInvoice(invoiceId: string, invoiceData: UpdateInvoiceDto) {
    const organization = await this.findRevstackOrgById(
      invoiceData.organizationId,
    );
    const params = {
      ...invoiceData,
      organizationId: organization.id,
    };
    const invoice = await this.invoiceService.findInvoiceById(invoiceId);
    if (invoice.organizationId != invoiceData.organizationId)
      throw new AppInputException(
        'Oragnization mismatch. Cannot update invoice.',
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
            const org = await this.revstackOrganization.findRevstackOrgById(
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
            const user =
              await this.revstackUserService.findUserByRevstackUserId(
                params.issueTo.id,
              );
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

      if (params.status === InvoiceStatus.PAID) {
        // find all invoice items
        const items = await this.invoiceItemRepo.findAll({
          where: { invoiceId: invoice.id },
        });
        // get the product quantity from each item
        const productQuantity = items.map((item) => {
          return {
            productId: item.productId,
            quantity: item.quantity,
          };
        });
        // update product quantity sold
        await Promise.all(
          productQuantity.map(async (product) => {
            return await this.productService.updateProductQuantitySold({
              productId: product.productId,
              quantitySold: product.quantity,
            });
          }),
        );
        await this.addInvoiceActivity({
          invoiceId: invoice.id,
          activity: 'Marked this invoice as paid',
          userId: invoice.ownerId,
        });
      }

      if (
        params.items &&
        params.items.length > 0 &&
        invoice.status !== InvoiceStatus.PAID
      ) {
        // delete initials
        await this.invoiceItemRepo.destroy({
          where: {
            invoiceId: invoice.id,
          },
        });

        await Promise.all(
          params.items.map(async (item) => {
            return await this.revstackInvoiceItemService.addItemToInvoice(
              invoice.id,
              item,
              organization,
            );
          }),
        );
      }

      return await this.findInvoiceById(invoice.id);
    } catch (e) {
      throw new AppInputException(e.message);
    }
  }

  async findInvoiceById(invoiceId: string) {
    const invoice = await this.invoiceRepo.findOne({
      where: { id: invoiceId, isDeleted: false },
    });
    if (!invoice) throw new AppInputException('Invoice does not exists.');
    return invoice;
  }

  async deleteInvoice(params: DeleteInvoiceDto) {
    const { invoice } = await this.deleteInvoiceById(params);
    await this.addInvoiceActivity({
      invoiceId: invoice.id,
      activity: 'Deleted this invoice',
      userId: invoice.ownerId,
    });

    return await this.invoiceService.getPrettyInvoiceData(invoice);
  }

  async deleteInvoiceById(params: DeleteInvoiceDto) {
    const invoice = await this.findInvoiceById(params.InvoiceId);
    // if (invoice.organizationId !== params.organizationId)
    //   throw new AppInputException(
    //     'organization mixmatch. Cannot delete invoice',
    //   );

    await invoice.destroy();

    return {
      invoice,
      completed: true,
    };
  }

  async generateInvoiceNumber(organizationId: string) {
    const organization = await this.findRevstackOrgById(organizationId);
    return this.getInvoiceNumber(organization.organizationId);
  }

  async getAllTax(organizationId: string) {
    return this.invoiceTaxDiscountService.getAllTax(organizationId);
  }

  private async findRevstackOrgById(organizationId: string) {
    const organization = await this.revstackOrganization.findRevstackOrgById(
      organizationId,
    );
    if (!organization)
      throw new AppInputException('Organization does not exist');
    return organization;
  }

  async getAllDiscount(organizationId: string) {
    return this.invoiceTaxDiscountService.getAllDiscount(organizationId);
  }

  async getTaxDiscountById(taxId: string, organizationId: string) {
    const organization = await this.findRevstackOrgById(organizationId);
    return this.invoiceTaxDiscountService.findById(taxId, organization.id);
  }

  async deleteTaxDiscount(params: { taxId: string; organizationId: string }) {
    const organization = await this.findRevstackOrgById(params.organizationId);
    return this.invoiceTaxDiscountService.deleteById({
      id: params.taxId,
      organizationId: organization.id,
    });
  }

  async createTaxDiscount(params: {
    organizationId: string;
    type: InvoiceTaxDiscountTypes;
    name: string;
    value: number;
    valueType: InvoiceTaxDiscountValueTypes;
  }) {
    const organization = await this.findRevstackOrgById(params.organizationId);
    const user = await this.revstackUserService.findRevstackUserById(
      organization.revstackUserId,
    );
    if (!user) throw new AppInputException('User does not exist');
    return this.taxDiscountRepo.create({
      ...params,
      type: params.type.toLowerCase(),
      name: params.name,
      value: params.value,
      valueType: params.valueType.toLowerCase(),
      organizationId: params.organizationId,
      ownerId: user.id,
    });
  }

  private async findUserRevstackId(userId: string) {
    const user = await this.revstackUserService.findUserByRevstackUserId(
      userId,
    );
    if (!user) throw new AppInputException('User does not exist');
    return user;
  }

  async updateTaxDiscount(params: UpdateTaxDiscountDto, taxId: string) {
    const data = await this.taxDiscountRepo.findOne({
      where: { id: taxId, isDeleted: false },
    });
    if (!data) throw new AppInputException('Tax/Discount not found');
    const newData = await data.update({
      type: params.type ? params.type.toLowerCase() : data.type,
      name: params.name ?? data.name,
      value: params.value ?? data.value,
      valueType: params.valueType
        ? params.valueType.toLowerCase()
        : data.valueType,
    });
    return newData.dataValues;
  }

  getRepeatPeriods() {
    return Object.values(InvoiceRepeatPeriods).map((record) => {
      return {
        name: record,
      };
    });
  }

  async getPayableInvoices(customerId: string) {
    return this.invoiceService.getPayableInvoices(customerId);
  }

  async createInvoiceRecurring(invoiceData: CreateRevstackRecurringInvoiceDTO) {
    const organization = await this.findRevstackOrgById(
      invoiceData.organizationId,
    );
    const user = await this.findUserRevstackId(organization.revstackUserId);
    const invoice = await this.invoiceService.createRecurringInvoice(
      {
        ...invoiceData,
        issueTo: {
          type: invoiceData.issueTo?.type || '',
          id:
            invoiceData.issueTo?.type === CustomerTypes.USER
              ? user.id
              : organization.organizationId || '',
        },
        organizationId: organization.organizationId,
      },
      user.id,
    );

    await this.addInvoiceActivity({
      invoiceId: invoice.id,
      activity: 'Recurring revstack Invoice was created',
      userId: invoice.ownerId,
    });
    await this.revstackInvoiceRepository.create({
      revstackUserId: organization.revstackUserId,
      revstackOrganizationId: invoiceData.organizationId,
      organizationId: organization.organizationId,
      userId: user.id,
      customerId: invoiceData.customerId,
      vendorId: invoiceData.vendorId,
      invoiceId: invoice.id,
    });
    return await this.invoiceService.getPrettyInvoiceData(invoice);
  }

  async deleteInvoiceItem(params: DeleteInvoiceItemDto) {
    const invoice = await this.invoiceItemService.deleteInvoiceItemById(params);
    await this.addInvoiceActivity({
      invoiceId: invoice.id,
      activity: 'Deleted an invoice item',
      userId: invoice.ownerId,
    });
    return await this.invoiceService.getPrettyInvoiceData(invoice);
  }

  async updateItemInInvoice(invoiceId: string, params: UpdateInvoiceItemDto) {
    const { invoice, itemDetails } = await this.revstackUpdateItemInInvoice(
      invoiceId,
      params,
    );
    await this.addInvoiceActivity({
      invoiceId: invoice.id,
      activity: `Updated item "${itemDetails}" within this invoice on revstack`,
      userId: invoice.ownerId,
    });
    return await this.invoiceService.getPrettyInvoiceData(invoice);
  }

  async revstackUpdateItemInInvoice(
    invoiceId: string,
    params: UpdateInvoiceItemDto,
  ) {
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
      tax: any = invoiceItem.tax,
      product: any = invoiceItem.productSnapshot;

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

    if (params.productId) {
      product = await this.productService.getProductById(params.productId);
      if (!product) throw new AppInputException('Product does not exists');

      // if (product.organizationId != invoice.organizationId)
      //   throw new AppInputException(
      //     'Product does not belong to this organization.',
      //   );
    }

    await this.invoiceItemRepo.update(
      {
        discount: params.discountId ? getTaxDiscountObject(discount) : discount,
        tax: params.taxId ? getTaxDiscountObject(tax) : invoiceItem.tax,
        itemDetails: params.itemDetails ?? invoiceItem.itemDetails,
        quantity: params.quantity ?? invoiceItem.quantity,
        itemRate: params.itemRate ?? invoiceItem.itemRate,
        productId: params.productId ?? invoiceItem.productId,
        productSnapshot: params.productId
          ? product
          : invoiceItem.productSnapshot,
      },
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

  async addItemToInvoice(invoiceId: string, params: CreateInvoiceItemDto) {
    const { invoice } = await this.revstackAddItemToInvoice(invoiceId, params);
    await this.addInvoiceActivity({
      invoiceId: invoice.id,
      activity: 'Added an item to this invoice on revstack',
      userId: invoice.ownerId,
    });
    return await this.invoiceService.getPrettyInvoiceData(invoice);
  }

  async revstackAddItemToInvoice(
    invoiceId: string,
    params: CreateInvoiceItemDto,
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
    // console.log(product.organizationId, invoice.organizationId, 'org');
    // if (product.organizationId != invoice.organizationId)
    //   throw new AppInputException(
    //     'Product does not belong to this organization.',
    //   );

    await this.invoiceItemRepo.create({
      invoiceId,
      discount: discount != null ? getTaxDiscountObject(discount) : {},
      tax: tax != null ? getTaxDiscountObject(tax) : {},
      itemDetails: params.itemDetails,
      quantity: params.quantity,
      itemRate: params.itemRate,
      productId: params.productId,
      productSnapshot: product,
    });

    return {
      completed: true,
      invoice,
      itemDetails: params.itemDetails,
    };
  }

  async removeCommentFromInvoice(data: DeleteCommentDto) {
    const { invoice, comment } =
      await this.invoiceCommentService.removeCommentFromInvoice(data);
    await this.addInvoiceActivity({
      invoiceId: invoice.id,
      activity: '"' + comment + '" Comment removed from revstack invoice',
      userId: invoice.ownerId,
    });
    return await this.invoiceService.getPrettyInvoiceData(invoice);
  }

  async addCommentToInvoice(data: AddCommentToInvoiceDto) {
    const { invoice, comment } =
      await this.invoiceCommentService.addCommentToInvoice(data);
    await this.addInvoiceActivity({
      invoiceId: invoice.id,
      activity: '"' + comment + '" Comment added to revstack invoice',
      userId: invoice.ownerId,
    });
    return await this.invoiceService.getPrettyInvoiceData(invoice);
  }

  async getInvoiceActivities(invoiceId: string) {
    return this.invoiceService.getInvoiceActivities(invoiceId);
  }
  async getInvoiceLink(invoiceId: string) {
    const invoice = await this.findInvoiceById(invoiceId);
    return this.generatePdfAndUpload(invoice);
  }

  async getPrettyInvoiceData(invoice: InvoiceModel) {
    const items = await this.invoiceItemService.getInvoiceItems(invoice.id);

    const invoiceDate = new Date();
    invoiceDate.setTime(invoice.invoiceDate);

    const dueDate = new Date();
    dueDate.setTime(invoice.invoiceDueDate);

    const organization = await this.revstackOrganization.findOrgById(
      invoice.organizationId,
    );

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

  async generatePdfAndUpload(invoice: InvoiceModel) {
    try {
      const record = await this.getPrettyInvoiceData(invoice);

      const invoiceFileName = Date.now() + '_invoice.pdf';

      // create a document and pipe to a blob
      const doc = new PDFDocument({ size: 'A4' });
      doc.pipe(fs.createWriteStream(invoiceFileName));
      const genrator = new InvoicePdfGenerator();
      genrator.generateHeader(doc, record);
      genrator.generateCustomerInformation(doc, record);
      genrator.generateInvoiceTable(doc, record);
      // genrator.generateFooter(doc);
      doc.end();

      const clientInstance = this.supabaseUploadService.getClientInstance();

      this.logger.debug(
        `Checking if bucket called "${this.bucketName}" exists.`,
      );

      const getBucket = await clientInstance.storage.getBucket(this.bucketName);

      if (getBucket.data == null) {
        this.logger.debug(`Creating a bucket called "${this.bucketName}"`);
        await clientInstance.storage.createBucket(this.bucketName, {
          public: true,
        });
      }
      if (invoice.invoiceLink != '') {
        // delete previous
        await clientInstance.storage
          .from(this.bucketName)
          .remove([invoiceFileName]);
      }

      const fileContent = await fs.readFile(invoiceFileName);

      this.logger.debug(
        `Started upload process to bucket called "${this.bucketName}"`,
      );
      const upload: any = await clientInstance.storage
        .from(this.bucketName)
        .upload(`/${invoiceFileName}`, fileContent, {
          contentType: 'application/pdf',
          upsert: true,
        });

      if (upload.data !== null) {
        this.logger.debug('Completed upload process to bucket');
        const url = clientInstance.storage
          .from(this.bucketName)
          .getPublicUrl(upload.data.path);

        await fs.unlink(invoiceFileName);
        await this.invoiceRepo.update(
          {
            invoiceLink: url.data.publicUrl,
          },
          {
            where: {
              id: invoice.id,
            },
          },
        );
        return url.data.publicUrl;
      } else {
        this.logger.debug('Upload process failed.');
        this.logger.error(upload.error);
      }
    } catch (e) {
      console.log(e);
      this.logger.error(e.message);
      throw new AppInputException('Could not generate invoice link');
    }
  }

  async getOrganizationInvoiceSummary(organizationId: string) {
    return this.invoiceService.getOrganizationInvoiceSummary(organizationId);
  }

  async getCustomerInvoices(customerId: string, queryInput: HttpFullQuery) {
    let revstackInvoices;
    if (queryInput.filterWithJoin) {
      revstackInvoices = await this.revstackInvoiceRepository
        .query({
          filter: {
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
      revstackInvoices = await this.revstackInvoiceRepository
        .query({
          filter: { customerId, deletedAt: null, ...queryInput.filter },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .execute();
    }
    if (revstackInvoices.vector > 0) {
      revstackInvoices.list = await Promise.all(
        revstackInvoices.list.map(async (row: any) => {
          const record: any = row;
          const invoice = await this.invoiceService.findInvoiceById(
            record.data.invoiceId,
          );
          record.data = await this.invoiceService.getPrettyInvoiceData(invoice);
          return record.data;
        }),
      );
    }
    return revstackInvoices;
  }
}
