import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import {
  CreateCustomerTier2UpgradeDto,
  CreateCustomerTier3BussinessUpgradeDto,
  CreateCustomerTier3PersonalUpgradeDto,
  CreateCustomerUpgrateNonLinearDto,
} from './dto/create-customer-upgrade.dto';

import { UpdateCustomerUpgradeDto } from './dto/update-customer-upgrade.dto';
import {
  PaginationQueryDTO,
  PaginationQueryService,
} from '../common/pagination';
import { APP_REPOSITORIES } from 'src/core/constants';
import { CustomerUpgradeRepository } from 'src/core/database/repositories/customer-upgrade.repo';
import DocumentsVerificationModel from 'src/core/database/models/documents-verifications.model';
import {
  ACCOUNT_TYPE,
  ID_TYPE,
  TIER,
  UPGRADE_REQUEST_STATUS,
} from 'src/core/types/enums/kyc.service.enums';

@Injectable()
export class CustomerUpgradeRepo {
  constructor(
    @Inject(APP_REPOSITORIES.CUSTOMER_UPGRADE)
    private readonly customerUpgradeRepository: CustomerUpgradeRepository,
  ) {}

  async createTier1CustomerUpgrade(tier1Payload: {
    customerReference: string;
    idType?: ID_TYPE | undefined;
    idNumber?: string | undefined;
    idUrl?: string | undefined;
    bvn?: string | undefined;
  }) {
    try {
      const customerUpgrade = await this.customerUpgradeRepository.create({
        ...tier1Payload,
        tier: TIER.TIER_ONE,
      });
      return customerUpgrade;
    } catch (error) {
      throw new InternalServerErrorException(error.errors[0].message);
    }
  }

  async createTier2CustomerUpgrade(data: CreateCustomerTier2UpgradeDto) {
    try {
      const foundCustomerUpgrade = await this.customerUpgradeRepository.findOne(
        {
          where: {
            customer_reference: data.customerReference,
            tier: TIER.TIER_ONE,
          },
        },
      );
      if (!foundCustomerUpgrade) {
        throw new NotFoundException('Upgrade to Tier 1 required.');
      }
      foundCustomerUpgrade.set({
        ...data,
        tier: TIER.TIER_TWO,
        status: UPGRADE_REQUEST_STATUS.PENDING,
      });
      await foundCustomerUpgrade.save();
      return foundCustomerUpgrade;
    } catch (error) {
      throw new InternalServerErrorException(error.errors[0].message);
    }
  }

  async createTier3PersonalCustomerUpgrade(
    createCustomerTier3PersonalUpgradeDto: CreateCustomerTier3PersonalUpgradeDto,
  ) {
    try {
      const customerUpgrade = await this.customerUpgradeRepository.findOne({
        where: {
          customer_reference:
            createCustomerTier3PersonalUpgradeDto.customerReference,
          account_type: ACCOUNT_TYPE.PERSONAL,
        },
      });
      if (!customerUpgrade) {
        throw new NotFoundException(
          'Personal account upgrade to Tier 2 required.',
        );
      }
      customerUpgrade.set({
        ...createCustomerTier3PersonalUpgradeDto,
        tier: TIER.TIER_THREE,
        status: UPGRADE_REQUEST_STATUS.PENDING,
      });
      await customerUpgrade.save();
      return customerUpgrade;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new NotFoundException(error.message);
      }
      throw new InternalServerErrorException(error.errors[0].message);
    }
  }

  async createTier3BussinessCustomerUpgrade(
    createCustomerTier3BussinessUpgradeDto: CreateCustomerTier3BussinessUpgradeDto,
  ) {
    try {
      const customerUpgrade = await this.customerUpgradeRepository.findOne({
        where: {
          customer_reference:
            createCustomerTier3BussinessUpgradeDto.customerReference,
          account_type: ACCOUNT_TYPE.BUSINESS,
        },
      });
      if (!customerUpgrade) {
        throw new NotFoundException(
          'Business account upgrade to Tier 2 required.',
        );
      }
      customerUpgrade.set({
        ...createCustomerTier3BussinessUpgradeDto,
        tier: TIER.TIER_THREE,
        status: UPGRADE_REQUEST_STATUS.PENDING,
      });
      await customerUpgrade.save();
      return customerUpgrade;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new NotFoundException(error.message);
      }
      throw new InternalServerErrorException(error.errors[0].message);
    }
  }

  async createCustomerUpgradeNonLinear(
    data: CreateCustomerUpgrateNonLinearDto,
  ) {
    try {
      const foundCustomerUpgrade = await this.customerUpgradeRepository.findOne(
        {
          where: {
            customer_reference: data.customerReference,
          },
        },
      );
      if (foundCustomerUpgrade) {
        foundCustomerUpgrade.set({
          ...data,
        });
        await foundCustomerUpgrade.save();
        return foundCustomerUpgrade;
      }
      const customerUpgrade = await this.customerUpgradeRepository.create({
        ...data,
      });
      return customerUpgrade;
    } catch (error) {
      throw new InternalServerErrorException(error.errors[0].message);
    }
  }

  async getAll(paginationQueryDto: PaginationQueryDTO) {
    try {
      const paginationFilterDetail =
        PaginationQueryService.getPaginationFilterDetail(paginationQueryDto);
      const results = await this.customerUpgradeRepository.findAll({
        ...paginationFilterDetail,
        order: [['createdAt', 'DESC']],
      });
      const { count } = await this.customerUpgradeRepository.findAndCountAll();
      const meta = PaginationQueryService.getMeta({
        totalQueryCount: count,
        totalResultCount: results.length,
        currentPage: paginationQueryDto.pageNumber || 1,
        from: paginationFilterDetail.offset,
        itemsPerPage: paginationQueryDto.itemsPerPage || 20,
      });
      return { results, meta };
    } catch (error) {
      throw new InternalServerErrorException(error.errors[0].message);
    }
  }

  async findById(id: string) {
    try {
      const customerUpgrade = await this.customerUpgradeRepository.findByPk(
        id,
        { include: [DocumentsVerificationModel] },
      );
      return customerUpgrade;
    } catch (error) {
      throw new InternalServerErrorException(error.errors[0].message);
    }
  }

  async findByCustomerReference(customerReference: string) {
    try {
      const customerUpgrade = await this.customerUpgradeRepository.findOne({
        where: {
          customer_reference: customerReference,
        },
      });
      return customerUpgrade;
    } catch (error) {
      throw new InternalServerErrorException(error.errors[0].message);
    }
  }

  async updateCustomerUpgradeStatus(
    id: string,
    updateCustomerUpgradeDto: UpdateCustomerUpgradeDto,
  ) {
    try {
      const customerUpgrade = await this.customerUpgradeRepository.findByPk(id);
      if (!customerUpgrade) {
        throw new NotFoundException('Customer upgrade request not found.');
      }
      customerUpgrade.set({ ...updateCustomerUpgradeDto });
      await customerUpgrade.save();
      return customerUpgrade;
    } catch (error) {
      throw new InternalServerErrorException(error.errors[0].message);
    }
  }
}
