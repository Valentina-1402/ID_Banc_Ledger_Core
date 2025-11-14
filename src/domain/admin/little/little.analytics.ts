/* eslint-disable @typescript-eslint/no-empty-function */
import { Inject, Injectable } from '@nestjs/common';
import { Op } from 'sequelize';
import { APP_REPOSITORIES } from 'src/core/constants';
import { WalletTransactionRepository } from 'src/core/database/repositories/wallet-transaction.repo';
import {
  LittleAnalyticActiveTerminalQuery,
  LittleAnalyticActiveTerminalsResponse,
  LittleAnalyticActiveTerminalsResponseList,
  LittleAnalyticCardSalesQuery,
  LittleAnalyticCardSalesResponse,
  LittleAnalyticDateRangeSchoolQuery,
  LittleAnalyticOrgTerminalResponse,
  LittleAnalyticSchoolResponse,
  LittleAnalyticSortDateAndSchoolQuery,
  LittleAnalyticTerminalSalesResponse,
  LittleAnalyticTerminalsQuery,
  LittleAnalyticTerminalsResponse,
  LittleAnalyticTransactionChargesResponse,
} from './dto';
import { PosTerminalRepository } from 'src/core/database/repositories/pos-terminal.repo';
import { PosTransactionRepository } from 'src/core/database/repositories/pos-transactions.repo';
import { IGetQueries, PaginationService } from 'src/core/utils/pagination';
import PosTerminalModel from 'src/core/database/models/pos-terminal.model';
import OrganizationModel from 'src/core/database/models/organization.model';
import { WalletTransactionStatus } from 'src/core/types/enums';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import PosTerminalProfileModel from 'src/core/database/models/pos-profile.model';
import { CustomDatabaseHelper } from 'src/core/utils/dbHelper';
import { AppInputException } from 'src/core/exceptions';

@Injectable()
export class AdminLittleAnalyticService {
  private schoolablev3: any;
  constructor(
    @Inject(APP_REPOSITORIES.WALLET_TRANSACTION)
    private readonly walletTransactionRepo: WalletTransactionRepository,
    @Inject(APP_REPOSITORIES.POS_TERMINAL)
    private readonly posTerminalRepo: PosTerminalRepository,
    @Inject(APP_REPOSITORIES.POS_TRANSACTION)
    private readonly posTransactionRepo: PosTransactionRepository,
    private readonly terminalPaginationService: PaginationService<PosTerminalModel>,
    private readonly schoolPaginationService: PaginationService<OrganizationModel>,
    private readonly profilePaginationService: PaginationService<PosTerminalProfileModel>,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly organizationRepository: OrganizationRepository,
  ) {
    const dbHelper = new CustomDatabaseHelper();
    this.schoolablev3 = dbHelper.SequelizeActiveDatabase();
  }

  async getOrganisationTerminals(queryFilter: IGetQueries) {
    const condition: any = {};

    const terminals: any = await this.terminalPaginationService.paginate({
      model: PosTerminalModel,
      pagination: queryFilter,
      where: condition,
    });

    const data: LittleAnalyticOrgTerminalResponse[] = [];

    await Promise.all(
      terminals.data.map(async (terminal: PosTerminalModel) => {
        const [transactions] = await this.schoolablev3.query(
          `SELECT amount FROM pos_transactions WHERE pos_terminal_id = '${terminal.terminalId}' and status = 'successful'`,
        );

        // const testget = await this.posTerminalRepo.sequelizeInstance.query

        const transactionValues = transactions.map((row: any) => {
          return Number(row.amount);
        });

        const response: LittleAnalyticOrgTerminalResponse = {
          terminalId: terminal.terminalId,
          terminalName: terminal.name,
          transactionSalesCount: transactions.length,
          transactionSalesVolume:
            transactionValues.length > 0
              ? transactionValues.reduce((x: any, y: any) => x + y)
              : 0,
        };

        data.push(response);
      }),
    );

    terminals.data = data;

    return terminals;
  }

  async getSchoolsTransactions(
    query: LittleAnalyticTerminalsQuery,
    queryFilter: IGetQueries,
  ): Promise<LittleAnalyticSchoolResponse[]> {
    const today = new Date();
    const condition: any = { verificationStatus: 'approved' };

    if (query.today && query.today == 'yes') {
      today.setHours(0, 0, 0, 0);
      const currentTime = new Date();
      condition.createdAt = {
        [Op.gte]: today.getTime(),
        [Op.lte]: currentTime.getTime(),
      };
    }

    if (query.days) {
      const days = Number(query.days);
      if (days > 0) {
        today.setHours(0, 0, 0, 0);

        const startDate = new Date(today);
        startDate.setDate(today.getDate() - days);

        condition.createdAt = {
          [Op.gte]: startDate.getTime(),
          [Op.lte]: today.getTime(),
        };
      }
    }

    const conditionString = condition.createdAt
      ? ` and (created_at >= ${condition.createdAt[Op.gte]} and created_at <= ${
          condition.createdAt[Op.lte]
        })`
      : '';

    // get by category
    condition.category = {
      [Op.or]: [
        'Basic',
        'Basic and Secondary',
        'Secondary',
        'Tertiary Institution',
      ],
    };

    condition.verificationStatus = 'approved';
    if (condition.createdAt) delete condition.createdAt;

    const schools: any = await this.schoolPaginationService.paginate({
      model: OrganizationModel,
      pagination: queryFilter,
      where: condition,
    });

    const data: LittleAnalyticSchoolResponse[] = [];

    await Promise.all(
      schools.data.map(async (school: OrganizationModel) => {
        const [transactions] = await this.schoolablev3.query(
          `SELECT * FROM wallet_transactions WHERE organization_id = '${school.id}' AND status = '${WalletTransactionStatus.SUCCESSFUL}' ${conditionString}`,
        );

        const transactionValues = Array.isArray(transactions)
          ? transactions.map((row: any) => {
              return Math.abs(row.amount);
            })
          : [];

        const response: LittleAnalyticSchoolResponse = {
          schoolName: school.name,
          transactionVolume: transactions.length,
          transactionValue:
            transactionValues.length > 0
              ? transactionValues.reduce((x: any, y: any) => x + y)
              : 0,
        };

        data.push(response);
      }),
    );

    schools.data = data;

    return schools;
  }

  async getAllTerminals(
    query: LittleAnalyticTerminalsQuery,
    queryFilter: IGetQueries,
  ): Promise<LittleAnalyticTerminalsResponse[]> {
    const today = new Date();
    const condition: any = {};

    if (query.today && query.today == 'yes') {
      today.setHours(0, 0, 0, 0);
      const currentTime = new Date();
      condition.createdAt = {
        [Op.gte]: today.getTime(),
        [Op.lte]: currentTime.getTime(),
      };
    }

    if (query.days) {
      const days = Number(query.days);
      if (days > 0) {
        today.setHours(0, 0, 0, 0);

        const startDate = new Date(today);
        startDate.setDate(today.getDate() - days);

        condition.createdAt = {
          [Op.gte]: startDate.getTime(),
          [Op.lte]: today.getTime(),
        };
      }
    }

    const terminals: any = await this.terminalPaginationService.paginate({
      model: PosTerminalModel,
      pagination: queryFilter,
      where: condition,
    });

    const data: LittleAnalyticTerminalsResponse[] = [];

    await Promise.all(
      terminals.data.map(async (terminal: PosTerminalModel) => {
        const [transactions] = await this.schoolablev3.query(
          `SELECT * FROM pos_transactions WHERE pos_terminal_id = '${terminal.terminalId}' and status = 'successful'`,
        );

        const transactionValues = transactions.map((row: any) => {
          return Number(row.amount);
        });

        const response: LittleAnalyticTerminalsResponse = {
          terminalId: terminal.terminalId,
          terminalName: terminal.name,
          transactionVolume: transactions.length,
          transactionValue:
            transactionValues.length > 0
              ? transactionValues.reduce((x: any, y: any) => x + y)
              : 0,
        };

        data.push(response);
      }),
    );

    terminals.data = data;

    return terminals;
  }

  async getCardsSales(
    query: LittleAnalyticCardSalesQuery,
  ): Promise<LittleAnalyticCardSalesResponse> {
    // const internalAccountNumber = '8441001726';
    const transactionStatus = 'successful';
    const extraCondition: any = {};
    if (query.organizationId) {
      extraCondition.organizationId = query.organizationId;
    }
    const today = new Date();

    if (query.startDate && query.endDate) {
      const startDate = new Date(query.startDate.trim());
      const endDate = new Date(query.endDate.trim());
      endDate.setDate(endDate.getDate() + 1);
      if (isNaN(startDate.getTime()))
        throw new AppInputException('Invalid Start date');
      if (isNaN(endDate.getTime()))
        throw new AppInputException('Invalid End date');
      if (endDate < startDate)
        throw new AppInputException(
          'Start date must be greater than end date.',
        );
      extraCondition.createdAt = {
        [Op.gte]: startDate.getTime(),
        [Op.lte]: endDate.getTime(),
      };
    }

    if (query.sortMonth && query.sortMonth == 'yes') {
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      extraCondition.createdAt = {
        [Op.gte]: startOfMonth.getTime(),
        [Op.lte]: endOfMonth.getTime(),
      };
    }

    if (query.sortWeek && query.sortWeek == 'yes') {
      const dayOfWeek = today.getDay();
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - dayOfWeek);
      startOfWeek.setHours(0, 0, 0, 0); // Set to midnight

      const endOfWeek = new Date(today);
      endOfWeek.setDate(today.getDate() + (6 - dayOfWeek));
      endOfWeek.setHours(23, 59, 59, 999); // Set to the end of the day

      extraCondition.createdAt = {
        [Op.gte]: startOfWeek.getTime(),
        [Op.lte]: endOfWeek.getTime(),
      };
    }

    if (query.sortYear && query.sortYear == 'yes') {
      const startOfYear = new Date(today.getFullYear(), 0, 1);
      startOfYear.setHours(0, 0, 0, 0); // Set to midnight

      // Get the end of the current year (December 31st)
      const endOfYear = new Date(today.getFullYear(), 11, 31);
      endOfYear.setHours(23, 59, 59, 999); // Set to the end of the day

      extraCondition.createdAt = {
        [Op.gte]: startOfYear.getTime(),
        [Op.lte]: endOfYear.getTime(),
      };
    }

    const replacement = await this.walletTransactionRepo.findAndCountAll({
      where: {
        ...extraCondition,
        // toAccountNumber: internalAccountNumber,
        status: transactionStatus,
        memo: {
          [Op.iLike]: `%replacement%`,
        },
      },
    });

    const newCard = await this.walletTransactionRepo.findAndCountAll({
      where: {
        ...extraCondition,
        // toAccountNumber: internalAccountNumber,
        status: transactionStatus,
        memo: {
          [Op.iLike]: `%new card%`,
        },
      },
    });

    return {
      replacement: replacement.count,
      newCard: newCard.count,
    };
  }

  async getActiveTerminals(
    query: LittleAnalyticActiveTerminalQuery,
  ): Promise<LittleAnalyticActiveTerminalsResponse> {
    const condition: any = {};

    const today = new Date();

    if (query.sortMonth && query.sortMonth == 'yes') {
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      condition.createdAt = {
        [Op.gte]: startOfMonth.getTime(),
        [Op.lte]: endOfMonth.getTime(),
      };
    }

    if (query.sortWeek && query.sortWeek == 'yes') {
      const dayOfWeek = today.getDay();
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - dayOfWeek);
      startOfWeek.setHours(0, 0, 0, 0); // Set to midnight

      const endOfWeek = new Date(today);
      endOfWeek.setDate(today.getDate() + (6 - dayOfWeek));
      endOfWeek.setHours(23, 59, 59, 999); // Set to the end of the day

      condition.createdAt = {
        [Op.gte]: startOfWeek.getTime(),
        [Op.lte]: endOfWeek.getTime(),
      };
    }

    if (query.sortDate) {
      const startDate = new Date(query.sortDate);
      startDate.setHours(0, 0, 0, 0); // Set to midnight

      // Get the end of the day
      const endDate = new Date(query.sortDate);
      endDate.setHours(23, 59, 59, 999); // Set to the end of the day

      condition.createdAt = {
        [Op.gte]: startDate.getTime(),
        [Op.lte]: endDate.getTime(),
      };
    }

    const data: LittleAnalyticActiveTerminalsResponseList[] = [];

    let terminals: any = [];

    const conditionString = condition.createdAt
      ? ` and (created_at >= ${condition.createdAt[Op.gte]} and created_at <= ${
          condition.createdAt[Op.lte]
        })`
      : '';

    // conditionString += 'LIMIT 0,5';

    if (query.schoolId) {
      const [profile] = await this.schoolablev3.query(
        `SELECT * FROM pos_terminal_profiles WHERE owner_id = '${query.schoolId}'`,
      );
      if (profile.length > 0) {
        terminals = await this.posTerminalRepo.findAll({
          where: {
            posProfileId: profile[0].id,
          },
        });
      }
    } else {
      terminals = await this.posTerminalRepo.findAll({
        where: {},
      });
    }

    if (terminals.length > 0) {
      await Promise.all(
        terminals.map(async (terminal: PosTerminalModel) => {
          const [transactions] = await this.schoolablev3.query(
            `SELECT amount FROM pos_transactions WHERE pos_terminal_id = '${terminal.terminalId}' and status = 'successful' ${conditionString}`,
          );

          const transactionValues = transactions.map((row: any) => {
            return Number(row.amount);
          });

          const totalRevenue =
            transactionValues.length > 0
              ? transactionValues.reduce((x: any, y: any) => x + y)
              : 0;

          if (totalRevenue > 0 && transactions.length > 0) {
            data.push({
              terminalId: terminal.terminalId,
              terminalName: terminal.name,
              totalRevenue,
              transactionVolume: transactions.length,
            });
          }
          // data.push({
          //   terminalId: terminal.terminalId,
          //   terminalName: terminal.name,
          //   totalRevenue,
          //   transactionVolume: transactions.length,
          // });
        }),
      );
    }

    const totalActive = data.length;
    let pageNumber = Number(query.page ?? 1);
    const pageSize = Number(query.limit ?? 10);
    const totalPages = Math.ceil(totalActive / pageSize);
    if (pageNumber > totalPages) pageNumber = totalPages;

    const index = (pageNumber - 1) * pageSize;

    const response: any = [];
    let pageCount = 0;

    if (data.length > 0) {
      for (let start = index; start < totalActive; start++) {
        if (pageCount < pageSize) {
          response.push(data[start]);
          pageCount++;
        } else {
          break;
        }
      }
    }
    return {
      data: response,
      total: totalActive,
      totalRecords: totalPages,
      page: pageNumber,
    };
  }

  async getTotalTransactionCharges(
    query: LittleAnalyticDateRangeSchoolQuery,
  ): Promise<LittleAnalyticTransactionChargesResponse> {
    const today = new Date();
    const condition: any = { organizationId: { [Op.ne]: null } };

    if (query.startDate && query.endDate) {
      const startDate = new Date(query.startDate.trim());
      const endDate = new Date(query.endDate.trim());
      endDate.setDate(endDate.getDate() + 1);
      if (isNaN(startDate.getTime()))
        throw new AppInputException('Invalid Start date');
      if (isNaN(endDate.getTime()))
        throw new AppInputException('Invalid End date');
      if (endDate < startDate)
        throw new AppInputException(
          'Start date must be greater than end date.',
        );
      condition.createdAt = {
        [Op.gte]: startDate.getTime(),
        [Op.lte]: endDate.getTime(),
      };
    }

    if (query.sortMonth && query.sortMonth == 'yes') {
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      condition.createdAt = {
        [Op.gte]: startOfMonth.getTime(),
        [Op.lte]: endOfMonth.getTime(),
      };
    }

    if (query.sortWeek && query.sortWeek == 'yes') {
      const dayOfWeek = today.getDay();
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - dayOfWeek);
      startOfWeek.setHours(0, 0, 0, 0); // Set to midnight

      const endOfWeek = new Date(today);
      endOfWeek.setDate(today.getDate() + (6 - dayOfWeek));
      endOfWeek.setHours(23, 59, 59, 999); // Set to the end of the day

      condition.createdAt = {
        [Op.gte]: startOfWeek.getTime(),
        [Op.lte]: endOfWeek.getTime(),
      };
    }

    if (query.sortDate) {
      const startDate = new Date(query.sortDate);
      startDate.setHours(0, 0, 0, 0); // Set to midnight

      // Get the end of the day
      const endDate = new Date(query.sortDate);
      endDate.setHours(23, 59, 59, 999); // Set to the end of the day

      condition.createdAt = {
        [Op.gte]: startDate.getTime(),
        [Op.lte]: endDate.getTime(),
      };
    }

    const internalAccountNumber = '8441223414';
    const transactionStatus = 'successful';

    // const conditionString = condition.createdAt
    //   ? ` and (created_at >= ${condition.createdAt[Op.gte]} and created_at <= ${
    //       condition.createdAt[Op.lte]
    //     })`
    //   : '';

    if (query.schoolId) {
      condition.organizationId = query.schoolId;
    }

    // const transactions = await this.walletTransactionRepo.findAll({
    //   where: {
    //     ...condition,
    //     // toAccountNumber: internalAccountNumber,
    //     memo: {
    //       [Op.iLike]: 'Service charge%',
    //     },
    //     status: transactionStatus,
    //   },
    // });

    let conditionString = condition.createdAt
      ? ` and (created_at >= ${condition.createdAt[Op.gte]} and created_at <= ${
          condition.createdAt[Op.lte]
        })`
      : '';

    if (query.schoolId) {
      conditionString += ` and organization_id = '${condition.organizationId}'`;
    }

    const [transactions] = await this.schoolablev3.query(
      `SELECT * FROM wallet_transactions WHERE status = 'successful' and memo iLIKE '%service charge%' ${conditionString}`,
    );

    const totalCharges = transactions.map((row: any) => {
      return Math.abs(row.amount);
    });

    return {
      totalCharges:
        totalCharges.length > 0
          ? totalCharges.reduce((x: any, y: any) => x + y)
          : 0,
    };
  }

  async getTerminalSales(
    query: LittleAnalyticSortDateAndSchoolQuery,
    queryFilter: IGetQueries,
  ): Promise<LittleAnalyticTerminalSalesResponse[]> {
    const condition: any = {};

    const today = new Date();

    if (query.sortMonth && query.sortMonth == 'yes') {
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      condition.createdAt = {
        [Op.gte]: startOfMonth.getTime(),
        [Op.lte]: endOfMonth.getTime(),
      };
    }

    if (query.sortWeek && query.sortWeek == 'yes') {
      const dayOfWeek = today.getDay();
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - dayOfWeek);
      startOfWeek.setHours(0, 0, 0, 0); // Set to midnight

      const endOfWeek = new Date(today);
      endOfWeek.setDate(today.getDate() + (6 - dayOfWeek));
      endOfWeek.setHours(23, 59, 59, 999); // Set to the end of the day

      condition.createdAt = {
        [Op.gte]: startOfWeek.getTime(),
        [Op.lte]: endOfWeek.getTime(),
      };
    }

    if (query.sortDate) {
      const startDate = new Date(query.sortDate);
      startDate.setHours(0, 0, 0, 0); // Set to midnight

      // Get the end of the day
      const endDate = new Date(query.sortDate);
      endDate.setHours(23, 59, 59, 999); // Set to the end of the day

      condition.createdAt = {
        [Op.gte]: startDate.getTime(),
        [Op.lte]: endDate.getTime(),
      };
    }

    const conditionString = condition.createdAt
      ? ` and (created_at >= ${condition.createdAt[Op.gte]} and created_at <= ${
          condition.createdAt[Op.lte]
        })`
      : '';

    const data: LittleAnalyticTerminalSalesResponse[] = [];

    let terminals: any = [];

    if (query.schoolId) {
      const [profile] = await this.schoolablev3.query(
        `SELECT * FROM pos_terminal_profiles WHERE owner_id = '${query.schoolId}'`,
      );

      const [organization] = await this.schoolablev3.query(
        `SELECT name FROM organizations WHERE id = '${query.schoolId}'`,
      );

      if (profile.length > 0) {
        terminals = await this.posTerminalRepo.findAll({
          where: {
            posProfileId: profile[0].id,
          },
        });
      }

      if (terminals.length > 0) {
        await Promise.all(
          terminals.map(async (terminal: PosTerminalModel) => {
            const [transactions] = await this.schoolablev3.query(
              `SELECT amount FROM pos_transactions WHERE pos_terminal_id = '${terminal.terminalId}' and status = 'successful' ${conditionString}`,
            );

            const transactionValues = transactions.map((row: any) => {
              return Number(row.amount);
            });

            const totalRevenue =
              transactionValues.length > 0
                ? transactionValues.reduce((x: any, y: any) => x + y)
                : 0;

            if (totalRevenue > 0) {
              data.push({
                schoolName: organization.length > 0 ? organization[0].name : '',
                totalSales: totalRevenue,
                transactionCount: transactions.length,
              });
            }
          }),
        );
      }
      return data;
    } else {
      const profiles: any = await this.profilePaginationService.paginate({
        model: PosTerminalProfileModel,
        pagination: queryFilter,
        where: {},
      });

      if (profiles.data.length > 0) {
        await Promise.all(
          profiles.data.map(async (profile: PosTerminalProfileModel) => {
            const [organization] = await this.schoolablev3.query(
              `SELECT name FROM organizations WHERE id = '${profile.ownerId}'`,
            );
            const [terminals] = await this.schoolablev3.query(
              `SELECT terminal_id, name FROM pos_terminals WHERE pos_profile_id = '${profile.id}'`,
            );
            let totalSales = 0;
            let transactionCount = 0;
            if (terminals.length > 0) {
              await Promise.all(
                terminals.map(async (terminal: any) => {
                  const [transactions] = await this.schoolablev3.query(
                    `SELECT amount FROM pos_transactions WHERE pos_terminal_id = '${terminal.terminal_id}' and status = 'successful' ${conditionString}`,
                  );
                  // const transactions = await this.posTransactionRepo.findAll({
                  //   where: {
                  //     posTerminalId: terminal.terminal_id,
                  //     status: 'successful',
                  //     [Op.and]: {
                  //       ...condition,
                  //     },
                  //   },
                  // });

                  const transactionValues = transactions.map((row: any) => {
                    return Number(row.amount);
                  });

                  const totalRevenue =
                    transactionValues.length > 0
                      ? transactionValues.reduce((x: any, y: any) => x + y)
                      : 0;
                  totalSales += totalRevenue;
                  transactionCount += transactions.length;
                }),
              );
            }

            if (totalSales > 0) {
              data.push({
                schoolName: organization.length > 0 ? organization[0].name : '',
                totalSales,
                transactionCount,
              });
            }
          }),
        );
        profiles.total = profiles.data.length;
      }
      profiles.data = data;
      return profiles;
    }
  }
}
