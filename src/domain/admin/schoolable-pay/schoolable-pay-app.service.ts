/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { SchoolablePaySchoolRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-schools.repo';
import { SchoolablePayStudentRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-students.repo';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { AppInputException } from 'src/core/exceptions';
import { WalletStatus } from 'src/core/types/enums';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import { WalletTransactionService } from 'src/domain/wallet/wallet-transaction/wallet-transaction.service';
import {
  CreateBusinessWalletPayloadDto,
  CreateSchoolablePaySchoolDto,
} from './dto/schoolablepay-admin.dto';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { UserService } from 'src/domain/user/user.service';
import {
  SchoolTypes,
  SchoolablePayService,
} from 'src/apps/schoolablepay/schoolablepay.service';
import { SchoolablePayWalletService } from 'src/apps/schoolablepay/wallet/wallet.service';
import { CreateBusinessWalletResponseDto } from 'src/apps/schoolablepay/dto/schoolablepay.wallet.dto';
import { SchoolablePaySessionRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-sessions.repo';
import { SchoolablePayTermRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-terms.repo';
import { Op } from 'sequelize';
import { SchoolablePayK12InvoicePaymentsRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-k12-invoice-payments.repo';
import { SchoolablePayK12InvoiceRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-k12-invoices.repo';
import { InvoiceService } from 'src/domain/invoice/invoice.service';

@Injectable()
export class SchoolablePayAppAdminService {
  constructor(
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SCHOOLS)
    private readonly schoolRepo: SchoolablePaySchoolRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_STUDENTS)
    private readonly studentsRepo: SchoolablePayStudentRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    private readonly walletTransactionService: WalletTransactionService,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
    private readonly userService: UserService,
    private readonly schoolService: SchoolablePayService,
    private readonly schoolablePayWalletService: SchoolablePayWalletService,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SESSIONS)
    private readonly sessionRepo: SchoolablePaySessionRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_TERMS)
    private readonly schoolTermRepo: SchoolablePayTermRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_K12_INVOICE_PAYMENTS)
    private readonly k12InvoicePaymentRepo: SchoolablePayK12InvoicePaymentsRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_K12_INVOICES)
    private readonly k12InvoiceModel: SchoolablePayK12InvoiceRepository,
    private readonly invoiceService: InvoiceService,
  ) {}
  async createSchool(params: CreateSchoolablePaySchoolDto, schoolType: string) {
    const emailExists = await this.userRepository.findOne({
      where: {
        emailAddress: params.email,
      },
    });
    const payload: any = { ownerId: null, ...params };
    if (emailExists) {
      payload.ownerId = emailExists.id;
    } else {
      const createUser = await this.userService.createUser({
        emailAddress: params.email,
        password: params.password,
      });
      payload.ownerId = createUser?.id;
    }

    if (schoolType.toLowerCase() == SchoolTypes.TERTIARY.toLowerCase()) {
      return await this.schoolService.registerTertiarySchool({
        ownerId: payload.ownerId,
        schoolName: params.schoolName,
        schoolType: params.schoolType,
        email: params.email,
        address: params.address,
        webUrl: params.webUrl,
        phoneNumber: params.phoneNumber,
      });
    }
  }

  async getSchools(queryInput: HttpFullQuery) {
    if (queryInput.filterWithJoin) {
      return await this.schoolRepo
        .query({
          filter: {
            isDeleted: false,
            ...queryInput.filterWithJoin.filter,
          },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .join(queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.schoolRepo
        .query({
          filter: { isDeleted: false, ...queryInput.filter },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .execute();
    }
  }

  async getSchoolStudents(schoolId: string, queryInput: HttpFullQuery) {
    if (queryInput.filterWithJoin) {
      return await this.studentsRepo
        .query({
          filter: {
            isDeleted: false,
            schoolId,
            ...queryInput.filterWithJoin.filter,
          },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .join(queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.studentsRepo
        .query({
          filter: { isDeleted: false, schoolId, ...queryInput.filter },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .execute();
    }
  }

  async getSchool(schoolId: string) {
    const school = await this.schoolRepo.findOne({
      where: {
        id: schoolId,
        isDeleted: false,
      },
    });
    if (!school) throw new AppInputException('School does not exists.');
    const schoolWallet = await this.walletRepo.findByPk(school.walletId);
    return {
      ...school.dataValues,
      wallet: schoolWallet?.dataValues,
    };
  }

  async getSchoolWalletTransactions(
    schoolId: string,
    queryFilter: HttpFullQuery,
  ) {
    const school = await this.getSchool(schoolId);
    const wallet = await this.walletRepo.findByPk(school.walletId);
    queryFilter.filter = { toAccountNumber: wallet?.accountNumber };
    const transactions =
      await this.walletTransactionService.listWalletTransactions({
        queryInput: queryFilter,
      }); 

    return transactions;
  }

  async blockSchoolWallet(schoolId: string) {
    const school = await this.getSchool(schoolId);
    const wallet = await this.walletRepo.findByPk(school.walletId);
    if (!wallet) throw new AppInputException('School wallet does not exists.');
    wallet.status = WalletStatus.BLOCKED;
    await this.walletRepo.update(
      {
        status: wallet.status,
      },
      {
        where: {
          id: wallet.id,
        },
      },
    );
    return wallet;
  }

  async getSchoolStudentWallets(schoolId: string, queryInput: HttpFullQuery) {
    let response: any = {};

    if (queryInput.filterWithJoin) {
      response = await this.schoolRepo
        .query({
          filter: {
            isDeleted: false,
            schoolId,
            ...queryInput.filterWithJoin.filter,
          },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .join(queryInput.filterWithJoin)
        .execute();
    } else {
      response = await this.schoolRepo
        .query({
          filter: { isDeleted: false, schoolId, ...queryInput.filter },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .execute();
    }

    if (response.vector > 0) {
      response.list = await Promise.all(
        response.list.map(async (row: any) => {
          const record: any = row;
          const student: any = {
            id: row.id,
            surname: row.surname,
            firstName: row.firstName,
            middleName: row.middleName,
            gender: row.gender,
            schoolableRegNumber: row.schoolableRegNumber,
            wallet: await this.walletRepo.findByPk(row.walletId),
          };

          record.data = student;

          return record;
        }),
      );
    }

    return response;
  }

  async createBusinessWallet(
    params: CreateBusinessWalletPayloadDto,
  ): Promise<CreateBusinessWalletResponseDto> {
    return this.schoolablePayWalletService.createBusinessWallet(params);
  }

  async invoiceAnalytics(params: {
    schoolId: string;
    startDate: string;
    endDate: string;
    sessionId?: string;
    termId?: string;
  }) {
    const {startDate, endDate} = this.getDateRange({
      startDate: params.startDate,
      endDate: params.endDate,
    });
    const school = await this.schoolRepo.findByPk(params.schoolId);
    if (!school) throw new AppInputException('School does not exists.');
    const condition: any = {schoolId: school.id};
    if (params.sessionId) {
      const session = await this.sessionRepo.findOne({
        where: {
          schoolId: school.id,
          id: params.sessionId,
        },
      });
      if (!session) throw new AppInputException('Session ID does not match for school');
      condition.sessionId = session.id;
    }
    if (params.termId) {
      const term = await this.schoolTermRepo.findOne({
        where: {
          schoolId: school.id,
          id: params.termId,
        },
      });
      if (!term) throw new AppInputException('Term ID does not match for school');
      condition.termId = term.id;
    }
    const invoices = await this.k12InvoiceModel.findAll({
      where: {
        createdAt: {
          [Op.gte]: startDate.getTime(),
          [Op.lte]: endDate.getTime(),
        },
        ...condition,
      }
    });
    /**
     * Total number of invoices
     * Total volume 
     * Total revenue amount 
     * Total outstanding
     * Total paid
     */
    const response = {
      invoices: 0,
      volume : 0,
      revenue: 0,
      outstanding: 0,
      paid: 0,
    };
    if (invoices.length > 0) {
      response.invoices = invoices.length;
      for (const invoice of invoices) {
        const getInvoice: any = await this.invoiceService.findInvoiceById(invoice.invoiceId);
        const invoiceTotal = Number(getInvoice.invoiceSnapshot.total);
        if (invoice.invoicePaid) {
          response.paid += invoiceTotal;
        } else {
          response.outstanding += invoiceTotal;
        }
        response.volume += invoiceTotal;
      }
      if (response.paid > 0) response.revenue = (response.paid - response.outstanding);
    }
    return response;
  }

  private getDateRange(query: { startDate: string; endDate: string }) {
    const startDate = new Date(query.startDate.trim());
    const endDate = new Date(query.endDate.trim());
    endDate.setDate(endDate.getDate() + 1);

    if (startDate && endDate) {
      if (isNaN(startDate.getTime()))
        throw new AppInputException('Invalid Start date');
      if (isNaN(endDate.getTime()))
        throw new AppInputException('Invalid End date');
      if (endDate < startDate)
        throw new AppInputException(
          'Start date must be greater than end date.',
        );

      return { startDate, endDate };
    } else {
      throw new AppInputException(
        'Invalid start and end date. Please format date properly and try again. Eg. MM/DD/YYYY',
      );
    }
  }
}
