import { Inject, Injectable } from '@nestjs/common';
import PosTerminalModel from 'src/core/database/models/pos-terminal.model';
import PosTransactionModel from 'src/core/database/models/pos-transactions.model';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import {
  HttpFullQuery,
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { PosTerminalService } from 'src/domain/pos-terminal/pos-terminal.service';
import { PosTransactionService } from 'src/domain/pos-terminal/pos-transaction/pos-transaction.service';
import { RevstackOrganizationService } from '../organization/organization.service';
import { AppsService } from 'src/apps/apps.service';
import { APP_LABELS } from 'src/core/types/apps';
import { AppInputException } from 'src/core/exceptions';
import { APP_REPOSITORIES } from 'src/core/constants';
import { PosTerminalProfileRepository } from 'src/core/database/repositories/pos-profile.repo';
import { PosTerminalRepository } from 'src/core/database/repositories/pos-terminal.repo';
import { Op } from 'sequelize';
import { PosTransactionRepository } from 'src/core/database/repositories/pos-transactions.repo';

@Injectable()
export class RevstackPosService {
  constructor(
    private readonly posTerminalService: PosTerminalService,
    private readonly posTransactionService: PosTransactionService,
    private readonly revstackOrgService: RevstackOrganizationService,
    private readonly appsService: AppsService,
    @Inject(APP_REPOSITORIES.POS_PROFILE)
    private readonly posProfileRepo: PosTerminalProfileRepository,
    @Inject(APP_REPOSITORIES.POS_TERMINAL)
    private readonly posTerminalRepo: PosTerminalRepository,
    @Inject(APP_REPOSITORIES.POS_TRANSACTION)
    private readonly posTransactionRepo: PosTransactionRepository,
  ) {}

  async listPosTransactions(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<PosTransactionModel>> {
    const transactions = await this.posTransactionService.listPosTransactions(
      params,
    );

    return transactions;
  }

  async listOrgPosTransactions(
    params: {
      queryInput: HttpFullQuery;
      terminalId?: string;
      pan?: string;
    },
    organizationId: string,
  ) {
    const organization = await this.revstackOrgService.findRevstackOrgById(
      organizationId,
    );
    const posProfiles = await this.posProfileRepo.findAll({
      where: {
        ownerId: organization.organizationId,
      },
    });
    if (posProfiles.length == 0) return [];

    let filter: any = {
      $and: [],
      $or: [],
    };

    const profiles = posProfiles.map((profile) => {
      return { posProfileId: profile.id };
    });

    if (params.pan || params.terminalId) {
      const andFilter = [];
      if (params.pan) {
        andFilter.push({ cardPan: params.pan });
      }

      if (params.terminalId) {
        andFilter.push({ posTerminalId: params.terminalId });
      }

      filter['$and'] = andFilter;
      filter['$or'] = profiles;
    } else {
      filter = {
        $or: profiles,
      };
    }

    const mergedInput = HttpResourceQuery.mergeQueryFilter(
      params.queryInput,
      filter,
    );
    const transactions = await this.posTransactionService.listPosTransactions({
      queryInput: mergedInput,
    });
    return transactions;
  }

  async getOrgPOSTransactionAggregations(
    orgId: string,
  ): Promise<{ total: number; volume: number }> {
    const organization = await this.revstackOrgService.findRevstackOrgById(
      orgId,
    );
    if (!organization)
      throw new AppInputException('Organization does not exist on Revstack');

    const posProfiles = await this.posProfileRepo.findAll({
      where: {
        ownerId: organization.organizationId,
      },
    });
    if (posProfiles.length == 0) return { total: 0, volume: 0 };

    const profiles = posProfiles.map((x) => `'${x.id}'`);
    const whereCondition = `pos_profile_id IN '${profiles}'`;

    const [balaceData] = await this.posTransactionRepo.sequelizeInstance.query(
      `SELECT SUM(amount) AS 'amount', COUNT(*) AS 'count' from pos_transactions WHERE ${whereCondition}`,
    );
    const balanceD = <any[]>balaceData;

    return {
      total: balanceD[0].amount ? <number>balanceD[0].amount : 0,
      volume: balanceD[0].count ? <number>balanceD[0].count : 0,
    };
  }

  async listOrgPosTerminals(params: {
    query: PaginationQueryDto;
    organizationId: string;
  }): Promise<PaginatedResponseWithJoins<PosTerminalModel>> {
    const organization = await this.revstackOrgService.findRevstackOrgById(
      params.organizationId,
    );

    if (!organization) {
      throw new AppInputException('Organization not on revstack');
    }
    const app = await this.appsService.getAppByLabel(APP_LABELS.REVSTACK_APP);
    if (!app) {
      throw new Error('Revstack app not found');
    }

    const queryInput = HttpResourceQuery.extractQuery(params.query);
    const terminals = await this.posTerminalService.listPosTerminals({
      queryInput: {
        pageNumber: queryInput.pageNumber,
        pageSize: queryInput.pageSize,
        order: queryInput.order,
        filterWithJoin: {
          filter: queryInput.filterWithJoin?.filter ?? {},
          type: 'strict',
          joins: {
            ...queryInput.filterWithJoin?.joins,
            posProfile: {
              include: true,
              on: {
                ownerId: organization?.organizationId,
              },
            },
          },
        },
      },
    });
    return terminals;
  }

  async getTotalOrgPos(
    organizationId: string,
  ): Promise<{ total: number; active: number }> {
    const organization = await this.revstackOrgService.findRevstackOrgById(
      organizationId,
    );

    const posProfiles = await this.posProfileRepo.findAll({
      where: {
        ownerId: organization.organizationId,
      },
    });

    // const profileIds = posProfiles.map((profile) => {
    //   return { posProfileId: profile.id };
    // });

    const ids = posProfiles.map((x) => x.id);
    const filter = {
      posProfileId: {
        [Op.in]: ids,
      },
    };

    const terminals = await this.posTerminalRepo.findAll({
      where: filter,
    });

    const activeTerminals = await this.posTransactionService.activePosTerminals(
      ids,
    );

    return { total: terminals.length, active: activeTerminals };
  }
}
