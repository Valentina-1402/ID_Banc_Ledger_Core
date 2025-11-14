import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { AppInputException } from '../../core/exceptions';
import { OrganizationResponse } from '../../core/http/responses/models/organization.response';
import { APP_REPOSITORIES } from '../../core/constants';
import OrganizationModel from '../../core/database/models/organization.model';
import { UserService } from '../user/user.service';
import { ApiKeyService } from '../api-key/api-key.service';
import { IOrganizationService } from './organization';
import {
  CreateOrganizationDto,
  UpdateOrganizationDto,
  VerifyOrganizationDto,
} from './dto/organization.dto';
import UserModel from '../../core/database/models/user.model';
import { sequelizeFactory } from '../../core/database/util';
import { JwtService } from '@nestjs/jwt';
import { jwtConstants } from '../auth/constants';
import {
  EntityType,
  ORGANIZATION_MEMBER_ROLE,
  ORGANIZATION_MEMBER_STATUS,
  ORG_VERIFICATION_STATUS,
} from '../../core/types/enums';
import OrganizationMemberModel from '../../core/database/models/organization-member.model';
// import { EventEmitter2 } from '@nestjs/event-emitter';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { OrganizationMemberRepository } from 'src/core/database/repositories/organization-member.repo';
import { StringUtil } from '../../core/utils/string-util';
import QRCode from 'qrcode';
import {
  ResolvedOrganizationResponse,
  ResolvedUserResponse,
} from 'src/core/http/responses/models/qr-resolver.response';
import { UserRepresentation } from 'src/core/types/models/user.representation';

@Injectable()
export class OrganizationService implements IOrganizationService {
  private readonly logger = new Logger(OrganizationService.name);
  constructor(
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(APP_REPOSITORIES.ORGANIZATION_MEMBERS)
    private readonly organizationMemberRepository: OrganizationMemberRepository,
    private readonly apiKeyService: ApiKeyService,
    private readonly userService: UserService,
    private jwtService: JwtService, // private eventEmitter: EventEmitter2,
  ) {}

  private sequelize = sequelizeFactory();

  async setOrganization(organizationId: string, ownerId: string) {
    const org = await this.organizationRepository.findOne({
      where: { id: organizationId },
    });
    const orgMember = await this.organizationMemberRepository.findOne({
      where: { organizationId, userId: ownerId },
    });
    if (!orgMember) {
      throw new BadRequestException('you are not a member');
    }
    if (!org) throw new BadRequestException('organization not found');
    return {
      businessToken: this.jwtService.sign(
        {
          organizationId: org.id,
          organizationEmail: org?.email,
          isVerified: org.isVerified,
          memberId: orgMember.id,
          role: orgMember?.role,
        },
        {
          secret: jwtConstants.secret,
        },
      ),
    };
  }

  async validateNewOrganization(
    params: CreateOrganizationDto,
    ownerId: string,
  ): Promise<UserRepresentation> {
    const organizationOwner = await this.userService.findById(ownerId);

    if (!organizationOwner) {
      throw new AppInputException('Invalid Organization owner!');
    }
    const org = await this.findByName(params.name);
    if (org) throw new BadRequestException('organization name taken');

    return organizationOwner;
  }

  async createOrganization(
    params: CreateOrganizationDto,
    ownerId: UserModel['id'],
  ): Promise<OrganizationResponse> {
    try {
      const owner = await this.validateNewOrganization(params, ownerId);
      const { name, size, website } = params;

      const result = await this.sequelize.transaction(async (trans) => {
        const newOrganization = await this.organizationRepository.create(
          {
            name,
            employeeSize: size,
            website,
            ownerId,
            businessCode: StringUtil.generateShortUUID(),
            shortCode: this.generateShortCode(),
          },
          { transaction: trans },
        );

        await this.apiKeyService.generateApiKey({
          organizationId: newOrganization.dataValues.id,
        });
        // this.eventEmitter.emit('create.org.baswallet', {
        //   organizationId: newOrganization.dataValues.id,
        //   currency: 'NGN',
        //   ownerId: owner.id,
        //   accountName: params.name,
        // });

        await this.organizationMemberRepository.create({
          userId: newOrganization.dataValues.ownerId,
          organizationId: newOrganization.dataValues.id,
          role: ORGANIZATION_MEMBER_ROLE.OWNER,
          status: ORGANIZATION_MEMBER_STATUS.ACTIVE,
          email: owner.emailAddress,
          firstName: owner.firstName,
          lastName: owner.lastName,
        });

        return {
          name: newOrganization.dataValues.name,
          employeeSize: newOrganization.dataValues.size,
          website: newOrganization.dataValues.website,
          id: newOrganization.dataValues.id,
          isVerified: newOrganization.dataValues.isVerified,
          businessCode: newOrganization.dataValues.businessCode,
        };
      });

      return result;
    } catch (error) {
      if (error.message === 'organization name taken')
        throw new BadRequestException(error.message);
      throw new AppInputException(error.message);
    }
  }

  async createCafeoneOrganization(params: {
    name: string;
    id: string;
    ownerId: string;
  }): Promise<OrganizationResponse> {
    try {
      const owner = await this.validateNewOrganization(
        {
          name: params.name,
          website: '-',
        },
        params.ownerId,
      );

      const result = await this.sequelize.transaction(async (trans) => {
        const newOrganization = await this.organizationRepository.create(
          {
            id: params.id,
            name: params.name,
            employeeSize: '10',
            website: '-',
            ownerId: params.ownerId,
            businessCode: StringUtil.generateShortUUID(),
            shortCode: this.generateShortCode(),
          },
          { transaction: trans },
        );

        await this.apiKeyService.generateApiKey({
          organizationId: newOrganization.dataValues.id,
        });

        await this.organizationMemberRepository.create({
          userId: newOrganization.dataValues.ownerId,
          organizationId: newOrganization.dataValues.id,
          role: ORGANIZATION_MEMBER_ROLE.OWNER,
          status: ORGANIZATION_MEMBER_STATUS.ACTIVE,
          email: owner.emailAddress,
          firstName: owner.firstName,
          lastName: owner.lastName,
        });

        return {
          name: newOrganization.dataValues.name,
          employeeSize: newOrganization.dataValues.size,
          website: newOrganization.dataValues.website,
          id: newOrganization.dataValues.id,
          isVerified: newOrganization.dataValues.isVerified,
          businessCode: newOrganization.dataValues.businessCode,
        };
      });

      return result;
    } catch (error) {
      if (error.message === 'organization name taken')
        throw new BadRequestException(error.message);
      throw new AppInputException(error.message);
    }
  }

  async findByOwner(ownerId: string): Promise<OrganizationResponse[]> {
    const organizations = await this.organizationRepository.findAll({
      where: {
        ownerId,
      },
      include: [
        {
          model: OrganizationMemberModel,
          where: { userId: ownerId },
        },
      ],
    });
    return organizations.map((org) => org.dataValues);
  }

  async findById(
    organizationId: string,
  ): Promise<OrganizationResponse | undefined> {
    const organization = await this.organizationRepository.findOne({
      where: {
        id: organizationId,
      },
    });

    return organization?.dataValues;
  }

  async findByEmail(email: string): Promise<OrganizationResponse | undefined> {
    const organization = await this.organizationRepository.findOne({
      where: {
        email,
      },
    });

    return organization?.dataValues;
  }

  async findByName(name: string) {
    const organization = await this.organizationRepository.findOne({
      where: {
        name,
      },
    });

    return organization;
  }

  async updateOrganization(
    params: UpdateOrganizationDto,
    organizationId: OrganizationModel['id'],
    ownerId?: OrganizationModel['ownerId'],
  ): Promise<OrganizationResponse> {
    let where: { id: string; ownerId?: string } = {
      id: organizationId,
    };
    if (ownerId)
      where = {
        id: organizationId,
        ownerId,
      };

    const organization = await this.organizationRepository.findOne({
      where,
    });
    if (!organization) throw new AppInputException('Invalid Organization!');
    const {
      name,
      phoneNumber,
      address,
      email,
      city,
      state,
      country,
      buildingNumber,
      type,
      logoUrl,
    } = params;
    if (name && name != organization.name) {
      const deletedOrgByName = await this.organizationRepository.findOne({
        where: { name },
        paranoid: false,
      });
      if (deletedOrgByName)
        throw new BadRequestException('organization name taken');
    }

    await organization.update({
      name: name ? name : organization.name,
      phoneNumber: phoneNumber ? phoneNumber : organization.phone,
      address: address ? address : organization.address,
      email: email ? email : organization.email,
      buildingNumber: buildingNumber
        ? buildingNumber
        : organization.buildingNumber,
      city: city ? city : organization.city,
      state: state ? state : organization.state,
      country: country ? country : organization.country,
      employeeSize: params.size ? params.size : organization.employeeSize,
      type: type ? type : organization.type,
      logoUrl: logoUrl ? logoUrl : organization.logoUrl,
    });

    const org = await this.organizationRepository.findOne({
      where,
    });
    if (!org) throw new AppInputException('Invalid Organization!');
    return org.dataValues;
  }

  async findOneOrganization(
    organizationId: OrganizationModel['id'],
    ownerId: OrganizationModel['ownerId'],
  ): Promise<OrganizationResponse> {
    const organization = await this.organizationRepository.findOne({
      where: {
        id: organizationId,
        ownerId,
      },
    });
    if (!organization) throw new AppInputException('Organization not found');
    return organization?.dataValues;
  }

  async listAllOrganizations(): Promise<OrganizationResponse[]> {
    const organizations = await this.organizationRepository.findAll({});

    return organizations.map((o) => o.dataValues);
  }

  async deleteAnOrganization(
    organizationId: OrganizationModel['id'],
    ownerId: OrganizationModel['ownerId'],
  ): Promise<boolean> {
    const organization = await this.organizationRepository.findOne({
      where: { id: organizationId, ownerId },
    });
    if (!organization) throw new AppInputException('Organization not found');

    await this.organizationRepository.destroy({
      where: { id: organizationId, ownerId },
    });

    return true;
  }

  async verifyOrganization(
    params: VerifyOrganizationDto,
    organizationId: OrganizationModel['id'],
    ownerId: OrganizationModel['ownerId'],
  ) {
    const organization = await this.organizationRepository.findOne({
      where: { id: organizationId, ownerId },
    });
    if (!organization) throw new AppInputException('Invalid Organization!');
    await organization.update({
      country: params.country,
      address: params.address,
      buildingNumber: params.buildingNumber,
      phone: params.phoneNumber,
      city: params.city,
      type: params.type,
      state: params.state,
      verificationStatus: ORG_VERIFICATION_STATUS.PENDING,
    });

    const org = await this.organizationRepository.findOne({
      where: { id: organizationId, ownerId },
    });
    return org;
  }

  async getOrganizationQrCode(organizationId: string) {
    const organization = await this.organizationRepository.findOne({
      where: { id: organizationId },
    });
    if (!organization) throw new AppInputException('Invalid Organization!');
    let orgCode = await organization.dataValues.businessCode;
    if (!orgCode) {
      orgCode = StringUtil.generateShortUUID();
      await organization.update({
        businessCode: orgCode,
      });
    }

    const url = await QRCode.toDataURL(orgCode);
    return url;
  }

  async resolveEntity(
    entityType: string,
    query: object,
  ): Promise<ResolvedUserResponse | ResolvedOrganizationResponse> {
    if (entityType === EntityType.USER) {
      const user = await this.userService.userResolver(query);

      return {
        surname: user?.lastName,
        firstName: user?.firstName,
        middleName: user?.middleName,
        phoneNumber: user?.phoneNumber,
        emailAddress: user?.emailAddress,
        sex: user?.sex,
      };
    } else {
      const organization = await this.organizationRepository.findOne({
        where: { ...query },
      });

      return {
        name: organization?.name,
        address: organization?.address,
        type: organization?.type,
        category: organization?.category,
        email: organization?.email,
        phone: organization?.phone,
        employeeSize: organization?.employeeSize,
        verificationStatus: organization?.verificationStatus,
      };
    }
  }

  private generateShortCode(): string {
    return `IDB-${new Date().getTime()}`;
  }
}
