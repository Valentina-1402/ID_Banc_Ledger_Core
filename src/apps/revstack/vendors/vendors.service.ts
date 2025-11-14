import { Inject, Injectable } from '@nestjs/common';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { UpdateVendorDto } from './dto/update-vendor.dto';
import { APP_REPOSITORIES } from 'src/core/constants';
import { RevstackVendorRepository } from 'src/core/database/repositories/revstack/revstack-app-vendor.repo';
import RevstackVendorModel from 'src/core/database/models/vendor.model';
import { PaginationService } from 'src/core/utils/pagination';
import { RevStackAppInvoicesRepository } from 'src/core/database/repositories/revstack/revstack-app-invoices.repo';
import RevstackAppInvoiceModel from 'src/core/database/models/revstack-app-invoices';
import { InvoiceService } from 'src/domain/invoice/invoice.service';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';

@Injectable()
export class RevstackVendorsService {
  constructor(
    @Inject(APP_REPOSITORIES.REVSTACK_APP_VENDOR)
    private vendorRepository: RevstackVendorRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_INVOICE)
    private readonly revstackInvoiceRepository: RevStackAppInvoicesRepository,
    private readonly revstackInvoicePaginationService: PaginationService<RevstackAppInvoiceModel>,
    private readonly invoiceService: InvoiceService,
  ) {}
  async create(
    organizationId: string,
    createVendorDto: CreateVendorDto,
  ): Promise<RevstackVendorModel> {
    const existingVendor = await this.vendorRepository.findOne({
      where: {
        email: createVendorDto.email,
        organizationId,
      },
    });
    if (existingVendor) {
      throw new Error('Vendor with this email already exists');
    }
    const existingVendorPhone = await this.vendorRepository.findOne({
      where: {
        phone: createVendorDto.phone,
        organizationId,
      },
    });
    if (existingVendorPhone) {
      throw new Error('Vendor with this phone number already exists');
    }
    return this.vendorRepository.create({
      ...createVendorDto,
      organizationId,
      bankAccount: createVendorDto.accountNumber || '',
    });
  }

  async findAllOrganizationVendor(
    organizationId: string,
    queryInput: HttpFullQuery | any = {},
  ) {
    const conditions: any = {};
    if (organizationId) {
      conditions.organizationId = organizationId;
    }
    let response: any = {};
    if (queryInput.filterWithJoin) {
      response = await this.vendorRepository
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
      response = await this.vendorRepository
        .query({
          filter: { ...conditions, ...queryInput.filter },
          pageNumber: queryInput.pageNumber ?? 1,
          pageSize: queryInput.pageSize ?? 100,
          order: queryInput.order ?? 'NEWEST_FIRST',
        })
        .execute();
    }
    return response;
  }

  async findVendorById(id: string) {
    return this.vendorRepository.findOne({
      where: {
        id,
      },
    });
  }

  async update(id: string, updateVendorDto: UpdateVendorDto) {
    const { name, phone, address, bankName, bankAccount } = updateVendorDto;
    const vendor = await this.vendorRepository.findOne({
      where: {
        id,
      },
    });
    if (!vendor) {
      throw new Error('Vendor not found');
    }
    const newVendor = await vendor.update({
      name: name || vendor.name,
      phone: phone || vendor.phone,
      address: address || vendor.address,
      bankName: bankName || vendor.bankName,
      bankAccount: bankAccount || vendor.bankAccount,
    });
    return newVendor;
  }

  async remove(id: string) {
    const removeVendor = await this.vendorRepository.destroy({
      where: {
        id,
      },
    });
    return removeVendor;
  }

  async getVendorInvoices(vendorId: string) {
    const revstackInvoices = await this.revstackInvoiceRepository.findAll({
      where: {
        vendorId,
      },
      include: [
        {
          model: RevstackVendorModel,
          required: true,
        },
      ],
    });
    const invoices = revstackInvoices.map(async (invoice) => {
      return await this.invoiceService.getPrettyInvoiceData(invoice.invoice);
    });
    return invoices;
  }

  async getVendorInvoice(vendorId: string, invoiceId: string) {
    const revstackInvoice = await this.revstackInvoiceRepository.findOne({
      where: {
        vendorId,
        invoiceId,
      },
    });
    const invoice = await this.invoiceService.findInvoiceById(invoiceId);
    if (!revstackInvoice || !invoice) {
      throw new Error('Invoice not found');
    }
    return await this.invoiceService.getPrettyInvoiceData(
      revstackInvoice.invoice,
    );
  }
}
