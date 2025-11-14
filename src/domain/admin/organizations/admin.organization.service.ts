import { BadRequestException, Inject } from '@nestjs/common';
import { ORG_VERIFICATION_STATUS } from '../../../core/types/enums';
import { APP_REPOSITORIES } from '../../../core/constants';
import OrganizationModel from '../../../core/database/models/organization.model';
import { AppInputException } from '../../../core/exceptions';
import { IVerifyCompanyRC } from './interfaces';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import LittleAppOrganizationModel from 'src/core/database/models/little-app-organizations.model';
import { LittleAppOrganizationRepository } from 'src/core/database/repositories/little/little-app-organization.repo';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { OrganizationService } from 'src/domain/organization/organization.service';
import { OrganizationResponse } from 'src/core/http/responses/models/organization.response';
import { OnboardService } from 'src/apps/little/onboard/onboard.service';
import { LittleService } from 'src/apps/little/little.service';
import { UpdateLittleOrganizationDto } from 'src/apps/little/dto/little.dto';
import { CreateSchoolOnLittleDto } from './dto';
import { UserService } from 'src/domain/user/user.service';

export class AdminOrganizationService {
  constructor(
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_ORGANIZATION)
    private readonly littleAppOrganizationRepository: LittleAppOrganizationRepository,
    private readonly organizationService: OrganizationService,
    private readonly littleOnboardService: OnboardService,
    private readonly littleAppService: LittleService,
    private readonly userService: UserService,
  ) {}

  async getAllOrganizations() {
    return this.organizationRepository.findAll({});
  }
  async getOneOrganization(id: string) {
    return this.organizationRepository.findByPk(id, {});
  }

  validateVerificationResponse(
    verificationResponse: IVerifyCompanyRC,
    org: OrganizationModel,
  ): boolean | '' {
    return (
      verificationResponse?.data.name &&
      verificationResponse.data.companyStatus !== 'Dissolved' &&
      verificationResponse.data.address !== org.address
    );
  }

  async verifyAnOrganization(
    organizationId: OrganizationModel['id'],
    verify: boolean,
    adminId: string,
  ): Promise<OrganizationModel> {
    const org = await this.organizationRepository.findOne({
      where: { id: organizationId },
    });
    if (!org) throw new BadRequestException('Organization not found');
    if (!verify) return org;

    if (org.isVerified) {
      throw new BadRequestException('organization is already verified');
    }

    await org.update({
      isVerified: true,
      verifiedAt: new Date().getTime().toString(),
      verifiedBy: adminId,
      verificationStatus: ORG_VERIFICATION_STATUS.APPROVED,
    });

    const newOrganization = await this.organizationRepository.findByPk(
      organizationId,
    );
    if (!newOrganization) throw new AppInputException('Organization not found');
    return newOrganization;
  }

  async listLittleOrganizations(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<LittleAppOrganizationModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.littleAppOrganizationRepository
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.littleAppOrganizationRepository
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async createSchoolOnLittle(
    payload: CreateSchoolOnLittleDto,
  ): Promise<OrganizationResponse> {
    if (!payload.ownerId && !payload.ownerDetail) {
      throw new AppInputException('Owner ID or Owner Detail is required');
    }

    let ownerId = '';

    if (payload.ownerId) {
      ownerId = payload.ownerId;
    } else if (payload.ownerDetail) {
      const user = await this.userService.findByEmailOrPhoneNumber({
        emailAddress: payload.ownerDetail.emailAddress,
        phoneNumber: payload.ownerDetail.phoneNumber,
      });

      if (!user) {
        const u = await this.userService.createUser({
          emailAddress: payload.ownerDetail.emailAddress,
          phoneNumber: payload.ownerDetail.phoneNumber,
        });

        if (!u) {
          throw new AppInputException('Unable to create user');
        }
        ownerId = u.id;
      } else {
        ownerId = user.id;
      }
    }

    const organization = await this.organizationService.createOrganization(
      {
        name: payload.name,
        website: payload.website,
        size: payload.size,
      },
      ownerId,
    );

    await this.littleOnboardService.registerOrganization({
      organizationId: organization.id,
      estimatedPopulation: payload.estimatedPopulation,
      schoolType: payload.schoolType,
      shouldCreateSettlementWallet: payload.enablePocketMony,
    });

    return organization;
  }

  async updateSchool(payload: UpdateLittleOrganizationDto): Promise<void> {
    await this.littleAppService.updateLittleOrganization(payload);
  }
}
