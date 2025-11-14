/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import LittleAppWalletModel from 'src/core/database/models/little-app-wallet.model';
import NfcCardsModel from 'src/core/database/models/nfc-cards.model';
import TaggedItemModel from 'src/core/database/models/tagged-items.model';
import TagModel from 'src/core/database/models/tags.model';
import WalletModel from 'src/core/database/models/wallet.model';
import { LittleAppOrganizationRepository } from 'src/core/database/repositories/little/little-app-organization.repo';
import { LittleAppUserRepository } from 'src/core/database/repositories/little/little-app-user.repo';
import { LittleAppWalletRepository } from 'src/core/database/repositories/little/little-app-wallet.repo';
import { SchoolablePaySchoolRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-schools.repo';
import { TagRepository } from 'src/core/database/repositories/tag.repo';
import { TaggedItemRepository } from 'src/core/database/repositories/tagged-item.repo';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { AppInputException } from 'src/core/exceptions';
import { TAG_TYPE } from 'src/core/types/enums';
import { LITTLE_APP_USER_ROLE } from 'src/core/types/enums/little.app.enums';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import {
  HttpFullQuery,
  HttpResourceQuery,
} from 'src/core/utils/paginator/query-dto';
import { NfcCardsService } from 'src/domain/cards/nfc.service';
import { UserService } from 'src/domain/user/user.service';
import { ConnectSchoolToLittleDto } from './dto';
import { Op } from 'sequelize';
import { LittleAppSchoolBridgeRepository } from 'src/core/database/repositories/little/little-app-school-bridge.repo';
import SchoolablePaySchoolModel from 'src/core/database/models/schoolablepay-schools.model';
import LittleAppSchoolBridgeModel from 'src/core/database/models/little-app-school-bridge.model';

@Injectable()
export class AdminLittleAppService {

  sqlQuery: string = `
  CREATE OR REPLACE FUNCTION get_inactive_wallets(months_interval INTEGER)
  RETURNS TABLE (id UUID, account_number VARCHAR(255), account_name VARCHAR(255)) AS $$
  BEGIN
    RETURN QUERY

      SELECT wallets.id, wallets.account_number, wallets.account_name
      FROM wallets

	    EXCEPT

      SELECT wallets.id, wallets.account_number, wallets.account_name
      FROM wallets
      LEFT JOIN wallet_transactions
      ON wallets.account_number = wallet_transactions.from_account_number OR wallets.account_number = wallet_transactions.to_account_number
      AND TO_TIMESTAMP(wallet_transactions.created_at) >= CURRENT_DATE - make_interval(months := months_interval)
      WHERE wallet_transactions.status = 'successful'

      UNION

      SELECT wallets.id, wallets.account_number, wallets.account_name
      FROM wallet_provider_links
      
      LEFT JOIN wallet_transactions
      ON wallet_provider_links.provider_account_number = wallet_transactions.to_account_number
      AND TO_TIMESTAMP(wallet_transactions.created_at) >= CURRENT_DATE - make_interval(months := months_interval)
      
      INNER JOIN wallets
      ON wallet_provider_links.account_number = wallets.account_number
      AND TO_TIMESTAMP(wallet_transactions.created_at) >= CURRENT_DATE - make_interval(months := months_interval)
      WHERE wallet_transactions.status = 'successful';
  END;

  $$ LANGUAGE plpgsql;
  `;

  constructor(
    @Inject(APP_REPOSITORIES.LITTLE_APP_USER)
    private readonly littleUserRepo: LittleAppUserRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly UserRepo: UserRepository,
    private readonly userService: UserService,
    private readonly nfcCardsService: NfcCardsService,
    @Inject(APP_REPOSITORIES.LITTLE_APP_WALLET)
    private readonly littleWalletRepo: LittleAppWalletRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_ORGANIZATION)
    private readonly littleOrganizationRepo: LittleAppOrganizationRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(APP_REPOSITORIES.TAG)
    private readonly tagRepo: TagRepository,
    @Inject(APP_REPOSITORIES.TAGGED_ITEM)
    private readonly tagItemRepo: TaggedItemRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SCHOOLS)
    private readonly schoolRepo: SchoolablePaySchoolRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_SCHOOL_BRIDGE)
    private readonly littleSchoolBridgeRepo: LittleAppSchoolBridgeRepository,
  ) {}

  async updateLittleUser(params: {
    id: string;
    email: string;
    phoneNo: string;
  }) {
    const littleUser = await this.littleUserRepo.findOne({
      where: {
        id: params.id,
      },
    });

    if (!littleUser) throw new AppInputException('Little user not found');

    const user = await this.UserRepo.findByPk(littleUser.userId);

    if (!user) throw new AppInputException('User not found');

    const { email, phoneNo } = params;

    if (user.emailAddress != email) {
      const findEmail = await this.UserRepo.findOne({
        where: {
          emailAddress: email,
        },
      });
      if (findEmail)
        throw new AppInputException(
          'Cannot change to this email. Email already in use by another user.',
        );
    }

    if (user.phoneNumber != phoneNo) {
      const findPhone = await this.UserRepo.findOne({
        where: {
          phoneNumber: phoneNo,
        },
      });
      if (findPhone)
        throw new AppInputException(
          'Cannot change to this phone number. Phone number already in use by another user.',
        );
    }

    user.emailAddress = email;
    user.phoneNumber = phoneNo;

    await this.UserRepo.update(
      {
        emailAddress: email,
        phoneNumber: phoneNo,
      },
      {
        where: {
          id: user.id,
        },
      },
    );

    return {
      emailAddress: user.emailAddress,
      phoneNumber: user.phoneNumber,
      littleUser,
    };
  }

  async listLittleNfcCards(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<NfcCardsModel>> {
    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      userId: {
        $ne: null,
      },
      walletId: {
        $ne: null,
      },
      organizationId: {
        $ne: null,
      },
      scheme: 'little_smart',
      issuer: 'little',
    });

    return this.nfcCardsService.listAllNfcCards({
      queryInput: mergedInput,
    });
  }

  async listLittleWallets(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<LittleAppWalletModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.littleWalletRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.littleWalletRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async listLittleWalletsFromWalletTable(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<WalletModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.walletRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.walletRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async removeSchoolFromLittle(params: {
    organizationId: string;
  }): Promise<void> {
    const organization = await this.littleOrganizationRepo.findOne({
      where: {
        organizationId: params.organizationId,
      },
    });

    if (!organization) {
      throw new AppInputException('Organization not a member of little');
    }

    const userExist = await this.littleUserRepo.findOne({
      where: {
        littleOrganizationId: organization.id,
        userRole: LITTLE_APP_USER_ROLE.CHILD,
      },
    });

    if (userExist) {
      throw new AppInputException(
        'Little organization already have student(s)',
      );
    }

    await organization.destroy({
      force: true,
    });
  }

  async createTag(params: {
    name: string;
    description?: string;
    type: TAG_TYPE
  }): Promise<{
    id: string;
    name: string;
    type: TAG_TYPE;
    description?: string;
  }> {
    const tag = await this.tagRepo.create(params)

    return tag.toJSON()
  }

  async updateTag(params: {
    id: string;
    name?: string;
    description?: string;
    // type?: TAG_TYPE
  }): Promise<{
    id: string;
    name: string;
    type: TAG_TYPE,
    description?: string;
  }> {
    const tag = await this.tagRepo.findByPk(params.id)

    if(!tag) {
      throw new AppInputException('Invalid tag ID')
    }

    if(params.description) {
      tag.description = params.description
    }

    if(params.name) {
      const nameExists = await this.tagRepo.findOne({
        where: {
          name: params.name,
          type: tag.type,
        }
      });

      if(nameExists) {
        throw new AppInputException('Tag name already')
      }

      tag.name = params.name;
    }

    await tag.save()

    return tag.toJSON()
  }

  async deleteTag(params: {
    id: string;
  }): Promise<void> {
    await this.tagRepo.destroy({
      where: {
        id: params.id
      },
      force: true,
    });

    await this.tagItemRepo.destroy({
      where: {
        tagId: params.id
      },
      force: true,
    });
  }

  async tagItem(params: {
    tagId: string;
    itemId: string;
  }): Promise<{
    id: string;
    tagId: string;
    itemId: string;
  }> {
    const tag = await this.tagRepo.findByPk(params.tagId);

    if(!tag) {
      throw new AppInputException('Invalid tag ID')
    }

    const tagItemExist = await this.tagItemRepo.findOne({
      where: {
        tagId: tag.id,
        itemId: params.itemId
      }
    });

    if(tagItemExist) {
      throw new AppInputException('Tag already exist')
    }

    const tagItem = await this.tagItemRepo.create({
      itemId: params.itemId,
      tagId: params.tagId
    });

    return tagItem.toJSON()
  }

  async unTagItem(params: {
    tagId: string;
    itemId: string;
  }): Promise<void> {
    const tag = await this.tagRepo.findByPk(params.tagId);

    if(!tag) {
      throw new AppInputException('Invalid tag ID')
    }

    const tagItemExist = await this.tagItemRepo.findOne({
      where: {
        tagId: tag.id,
        itemId: params.itemId
      }
    });

    if(!tagItemExist) {
      throw new AppInputException('Tagged Item does not exist')
    }

    await tagItemExist.destroy({
      force: true,
    })
  }

  async listTags(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<TagModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.tagRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.tagRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async listTagItems(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<TaggedItemModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.tagItemRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.tagItemRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async listSchoolablePaySchools(params: {
    queryInput: HttpFullQuery;
    type?: 'k-12' | 'tertiary' | any;
  }): Promise<PaginatedResponseWithJoins<SchoolablePaySchoolModel>>  {
    const condition: any = [{deletedAt: null}];
    if (params.type) {
      condition.push({type: params.type.toUpperCase()})
    }
    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      $and: condition,
    });

    params.queryInput = mergedInput;

    if (params.queryInput.filterWithJoin) {
      return await this.schoolRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.schoolRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async connectSchoolToLittle(params: ConnectSchoolToLittleDto): Promise<LittleAppSchoolBridgeModel> {
    const school = await this.schoolRepo.findOne({
      where: {
        orgId: params.schoolOrgId,
      },
    });
    if (!school) throw new AppInputException('School not found');
    const littleOrg = await this.littleOrganizationRepo.findOne({
      where: {
        [Op.or]: [
          {id: params.littleOrgId},
          {organizationId: params.littleOrgId},
        ],
      },
    });
    if (!littleOrg) throw new AppInputException('Little organization not found');

    // check bridge
    const bridge = await this.littleSchoolBridgeRepo.findOne({
      where: {
        schoolableOrganizationId: params.schoolOrgId,
        littleOrganizationId: littleOrg.id,
      },
    });
    if (bridge) throw new AppInputException('School already connected to Little organization');
    return await this.littleSchoolBridgeRepo.create({
      schoolableOrganizationId: params.schoolOrgId,
      littleOrganizationId: littleOrg.id,
      schoolId: school.id,
      ownerId: school.ownerId,
      schoolType: school.schoolType,
    });
  }

  async listLittleSchoolBridges(params: {
    queryInput: HttpFullQuery;
    type?: 'k-12' | 'tertiary' | any;
  }): Promise<PaginatedResponseWithJoins<LittleAppSchoolBridgeModel>> {
    const condition: any = [{deletedAt: null}];
    if (params.type) {
      condition.push({schoolType: params.type.toUpperCase()})
    }
    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      $and: condition,
    });

    params.queryInput = mergedInput;

    if (params.queryInput.filterWithJoin) {
      return await this.littleSchoolBridgeRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.littleSchoolBridgeRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }
}
