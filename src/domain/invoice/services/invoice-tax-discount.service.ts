import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { OrganizationService } from 'src/domain/organization/organization.service';
import { AppInputException } from 'src/core/exceptions';
import { InvoiceTaxDiscountRepository } from 'src/core/database/repositories/invoice/invoice-tax-discount.repo';
import {
  CreateTaxDiscountDto,
  DeleteTaxDiscountDto,
  UpdateTaxDiscountDto,
} from '../dto/invoice-tax-discount.dto';

export enum InvoiceTaxDiscountTypes {
  FLAT = 'flat',
  PERCENTAGE = 'percentage',
}

@Injectable()
export class InvoiceTaxDiscountService {
  constructor(
    @Inject(APP_REPOSITORIES.INVOICE_TAX_DISCOUNT)
    private readonly taxDiscountRepo: InvoiceTaxDiscountRepository,
    private readonly organizationService: OrganizationService,
  ) {}

  async create(params: CreateTaxDiscountDto, ownerId: string) {
    const organization = await this.organizationService.findById(
      params.organizationId,
    );

    if (!organization)
      throw new AppInputException('Organization does not exists.');
    const createTax = await this.taxDiscountRepo.create({
      type: params.type.toLowerCase(),
      name: params.name,
      value: params.value,
      valueType: params.valueType.toLowerCase(),
      organizationId: params.organizationId,
      ownerId,
    });
    if (!createTax) throw new AppInputException('Could not create tax.');
    return createTax;
  }

  async findById(id: string, organizationId = '') {
    const response = await this.taxDiscountRepo.findOne({
      where: { id, isDeleted: false },
    });
    if (organizationId !== '' && response?.organizationId !== organizationId)
      throw new AppInputException(
        'Organization ID does not match the organization who owns this discount or tax.',
      );
    if (!response) throw new AppInputException('Record does not exists.');
    return response;
  }

  async getAllTax(organizationId: string) {
    const taxs = await this.taxDiscountRepo.findAll({
      where: { organizationId, isDeleted: false, type: 'tax' },
    });
    if (!taxs) return [];

    return taxs;
  }

  async getAllDiscount(organizationId: string) {
    const discounts = await this.taxDiscountRepo.findAll({
      where: { organizationId, isDeleted: false, type: 'discount' },
    });
    if (!discounts) return [];

    return discounts;
  }

  async update(params: UpdateTaxDiscountDto, taxId: string) {
    const data = await this.findById(taxId, params.organizationId);
    await this.taxDiscountRepo.update(
      {
        type: params.type ? params.type.toLowerCase() : data.type,
        name: params.name ?? data.name,
        value: params.value ?? data.value,
        valueType: params.valueType
          ? params.valueType.toLowerCase()
          : data.valueType,
      },
      {
        where: { id: data.id },
      },
    );
    return true;
  }

  async deleteById(params: DeleteTaxDiscountDto) {
    const data = await this.findById(params.id);
    if (data.organizationId != params.organizationId)
      throw new AppInputException('Organization ID does not match.');
    await this.taxDiscountRepo.update(
      { isDeleted: true },
      {
        where: { id: data.id },
      },
    );
    return true;
  }
}
