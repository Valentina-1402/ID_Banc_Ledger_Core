import { Injectable } from '@nestjs/common';
import {
  CreateCustomerTier1UpgradeDto,
  CreateCustomerTier2UpgradeDto,
  CreateCustomerTier3BussinessUpgradeDto,
  CreateCustomerTier3PersonalUpgradeDto,
  CreateCustomerUpgrateNonLinearDto,
} from './dto/create-customer-upgrade.dto';
import { UpdateCustomerUpgradeDto } from './dto/update-customer-upgrade.dto';
import { CustomerUpgradeRepo } from './customer-upgrade.repository';
import { PaginationQueryDTO } from '../common/pagination';
import {
  ID_TYPE,
  TIER,
  UPGRADE_REQUEST_STATUS,
} from 'src/core/types/enums/kyc.service.enums';
import { AppInputException } from 'src/core/exceptions';

@Injectable()
export class CustomerUpgradeService {
  constructor(private customerUpgradeRepository: CustomerUpgradeRepo) {}

  async createCustomerTier1Upgrade(
    createCustomerTier1UpgradeDto: CreateCustomerTier1UpgradeDto,
  ) {
    const tier1Payload: {
      customerReference: string;
      idType?: ID_TYPE;
      idNumber?: string;
      idUrl?: string;
      bvn?: string;
    } = { customerReference: createCustomerTier1UpgradeDto.customerReference };
    if (createCustomerTier1UpgradeDto.nin) {
      if (!createCustomerTier1UpgradeDto.ninUrl) {
        throw new AppInputException('ninUrl is required when nin is supplied');
      }
      tier1Payload.idType = ID_TYPE.NIN;
      tier1Payload.idNumber = createCustomerTier1UpgradeDto.nin;
      tier1Payload.idUrl = createCustomerTier1UpgradeDto.ninUrl;
    }
    if (createCustomerTier1UpgradeDto.bvn) {
      tier1Payload.bvn = createCustomerTier1UpgradeDto.bvn;
    }
    if (
      !createCustomerTier1UpgradeDto.nin &&
      !createCustomerTier1UpgradeDto.bvn
    ) {
      throw new AppInputException('Please supply nin or bvn details.');
    }
    const customerTier1Upgrade =
      await this.customerUpgradeRepository.createTier1CustomerUpgrade(
        tier1Payload,
      );
    return customerTier1Upgrade;
  }

  async createCustomerUpgradeNonLinear(
    createCustomerUpgrateNonLinearDto: CreateCustomerUpgrateNonLinearDto,
  ) {
    const customerUpgradeNonLinear =
      await this.customerUpgradeRepository.createCustomerUpgradeNonLinear(
        createCustomerUpgrateNonLinearDto,
      );
    return customerUpgradeNonLinear;
  }

  async createCustomerTier2Upgrade(
    createCustomerTier2UpgradeDto: CreateCustomerTier2UpgradeDto,
  ) {
    const customerTier2Upgrade =
      await this.customerUpgradeRepository.createTier2CustomerUpgrade(
        createCustomerTier2UpgradeDto,
      );
    return customerTier2Upgrade;
  }

  async createCustomerTier3PersonalUpgrade(
    createCustomerTier3PersonalUpgradeDto: CreateCustomerTier3PersonalUpgradeDto,
  ) {
    const custumerTier3PersonalUpgrade =
      await this.customerUpgradeRepository.createTier3PersonalCustomerUpgrade(
        createCustomerTier3PersonalUpgradeDto,
      );
    return custumerTier3PersonalUpgrade;
  }

  async createCustomerTier3BussinessUpgrade(
    createCustomerTier3BussinessUpgradeDto: CreateCustomerTier3BussinessUpgradeDto,
  ) {
    const customerTier3BussinessUpgrade =
      await this.customerUpgradeRepository.createTier3BussinessCustomerUpgrade(
        createCustomerTier3BussinessUpgradeDto,
      );
    return customerTier3BussinessUpgrade;
  }

  async findAll(paginationQueryDto: PaginationQueryDTO) {
    const customerUpgrades = await this.customerUpgradeRepository.getAll(
      paginationQueryDto,
    );
    return customerUpgrades;
  }

  async findOne(id: string) {
    const customerUpgrade = await this.customerUpgradeRepository.findById(id);
    return customerUpgrade;
  }

  async getApprovedCustomerTier(customerReference: string) {
    const customerUpgrade =
      await this.customerUpgradeRepository.findByCustomerReference(
        customerReference,
      );
    if (!customerUpgrade) {
      throw new AppInputException('Invalid customer reference supplied!');
    }
    if (customerUpgrade.tier == TIER.TIER_ONE) {
      return customerUpgrade.status == UPGRADE_REQUEST_STATUS.APPROVED
        ? TIER.TIER_ONE
        : '';
    } else if (customerUpgrade.tier == TIER.TIER_TWO) {
      return customerUpgrade.status == UPGRADE_REQUEST_STATUS.APPROVED
        ? TIER.TIER_TWO
        : TIER.TIER_ONE;
    } else if (customerUpgrade.tier == TIER.TIER_THREE) {
      return customerUpgrade.status == UPGRADE_REQUEST_STATUS.APPROVED
        ? TIER.TIER_THREE
        : TIER.TIER_TWO;
    }
    return '';
  }

  async update(id: string, updateCustomerUpgradeDto: UpdateCustomerUpgradeDto) {
    const customerUpgrade =
      await this.customerUpgradeRepository.updateCustomerUpgradeStatus(
        id,
        updateCustomerUpgradeDto,
      );
    return customerUpgrade;
  }

  remove(id: number) {
    return `This action removes a #${id} customerUpgrade`;
  }
}
