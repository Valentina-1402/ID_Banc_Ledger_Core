/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-empty-function */
import { Inject, Injectable, Logger } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { SchoolablePayCourseRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-courses.repo';
import { SchoolablePaySchoolRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-schools.repo';
import { SchoolablePaySessionRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-sessions.repo';
import { SchoolablePayStudentRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-students.repo';
import {
  CustomerTypes,
  InvoiceService,
  InvoiceStatus,
} from 'src/domain/invoice/invoice.service';
import {
  AchieveSchoolInvoiceDto,
  AggregateSchoolInvoiceDto,
  ApproveInvoiceEditRequestDto,
  CreateBulkSchoolablePayK12InvoiceDto,
  CreateSchoolDiscountDto,
  CreateSchoolInvoiceItemDto,
  CreateSchoolablePayInstalmentInvoiceDto,
  CreateSchoolablePayK12InvoiceDto,
  CreateSchoolablePayOneTimeInvoiceDto,
  CreateStaffInvoicePermissionDto,
  InvoiceDate,
  ManuallyChargeSchoolInvoiceDto,
  OneTimeInvoiceDueDate,
  SchoolInvoiceActionsDto,
  SchoolInvoiceAnalyticsDto,
  SchoolInvoicePreferenceDto,
  UpdateSchoolabkePayK12InvoiceDto,
} from '../dto/schoolablepay.invoice.dto';
import { AppInputException } from 'src/core/exceptions';
import { CreateInvoiceDto } from 'src/domain/invoice/dto/invoice.dto';
import { AppsService } from 'src/apps/apps.service';
import { APP_LABELS } from 'src/core/types/apps';
import { SchoolablePaySemestersRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-semesters.repo';
import { SchoolTypes } from '../schoolablepay.service';
import { SchoolablePayInvoiceRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-invoices.repo';
import SchoolablePayInvoicesModel from 'src/core/database/models/schoolablepay-invoices.model';
import { SchoolablePayProductsRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-products.repo';
import { ProductRepository } from 'src/core/database/repositories/product.repo';
import { InvoiceRepository } from 'src/core/database/repositories/invoice/invoice.repo';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { AccountService } from 'src/domain/ledger/account/account.service';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { OnEvent } from '@nestjs/event-emitter';
import InvoiceModel from 'src/core/database/models/invoice.model';
import { SchoolablePayProductDiscountRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-products-discount.repo';
import {
  AttachClassroomDiscountDto,
  AttachSchoolInvoiceDiscountDto,
} from '../dto/schoolablepay.shared.dto';
import { InvoiceTaxDiscountRepository } from 'src/core/database/repositories/invoice/invoice-tax-discount.repo';
import {
  InvoiceTaxDiscountTypes,
  InvoiceTaxDiscountValueTypes,
} from 'src/core/database/models/invoice-tax-discount.model';
import { SchoolablePayTermRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-terms.repo';
import { SchoolablePayGroupsRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-groups.repo';
import { SchoolablePayClassroomsRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-classrooms.repo';
import { SchoolablePayK12InvoiceRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-k12-invoices.repo';
import { SchoolablePayInvoiceItemsRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-invoice-items.repo';
import { InvoiceItemsRepository } from 'src/core/database/repositories/invoice/invoice-items.repo';
import InvoiceItemsModel from 'src/core/database/models/invoice-items.model';
import { SchoolablePayStaffRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-staffs.repo';
import { SchoolablePayStaffRoles } from '../k12/schoolablepay-k12.service';
import { SchoolablePayClassroomDiscountRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-classroom-discount.repo';
import { InvoiceTaxDiscountService } from 'src/domain/invoice/services/invoice-tax-discount.service';
import { AuthenticatorService } from 'src/domain/auth/authenticator/authenticator.service';
import { SchoolablePayInvoiceEditRequestRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-invoice-edit-requests.repo';
import { SchoolablePayInvoiceStaffPermissionRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-invoice-staff-permision.repo';
import {
  HttpFullQuery,
  HttpResourceQuery,
} from 'src/core/utils/paginator/query-dto';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import SchoolablePayK12InvoicesModel from 'src/core/database/models/schoolablepay-k12-invoices.model';
import { InvoiceItemService } from 'src/domain/invoice/services/invoice-item.service';
import { SchoolablePayK12InvoicePaymentsRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-k12-invoice-payments.repo';
import { WalletTransactionService } from 'src/domain/wallet/wallet-transaction/wallet-transaction.service';
import AdmZip from 'adm-zip';
import * as fs from 'fs';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import { SchoolablePayStudentFamilyRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-student-family.repo';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { ChatService } from 'src/domain/notification/chat/chat.service';
import { SchoolablePayInvoicePreferenceRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-invoice-preference.repo';
import { SchoolInvoiceChargeEnum, SchoolInvoicePaymentReminderEnum } from 'src/core/database/models/schoolablepay-invoice-preference.model';
import { FamilyService } from 'src/domain/family/family.service';
import { EmailService } from 'src/domain/notification/email/email.service';
import { SchoolablePayFamiliesRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-families.repo';
import { Op } from 'sequelize';
import { UserService } from 'src/domain/user/user.service';
import { SchoolablePayClassroomStudentsRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-classroom-students.repo';

export enum K12InvoiceStatus {
  PAID = 'paid',
  PARTIAL = 'partial',
  PENDING = 'pending',
}
@Injectable()
export class SchoolablePayInvoiceService {
  private logger = new Logger('SchoolablePayInvoiceService');
  constructor(
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SCHOOLS)
    private readonly schoolRepo: SchoolablePaySchoolRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SESSIONS)
    private readonly sessionRepo: SchoolablePaySessionRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_STUDENTS)
    private readonly studentsRepo: SchoolablePayStudentRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_COURSES)
    private readonly courseRepo: SchoolablePayCourseRepository,
    private readonly invoiceService: InvoiceService,
    private readonly appsService: AppsService,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SEMESTERS)
    private readonly semesterRepo: SchoolablePaySemestersRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_INVOICES)
    private readonly schoolableInvoiceRepo: SchoolablePayInvoiceRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_PRODUCTS)
    private readonly schoolableProductRepository: SchoolablePayProductsRepository,
    @Inject(APP_REPOSITORIES.PRODUCTS)
    protected readonly productRepository: ProductRepository,
    @Inject(APP_REPOSITORIES.INVOICE)
    private readonly invoiceRepo: InvoiceRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    private readonly accountService: AccountService,
    private readonly walletService: WalletService,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_PRODUCTS_DISCOUNT)
    private readonly schoolProductDiscountRepo: SchoolablePayProductDiscountRepository,
    @Inject(APP_REPOSITORIES.INVOICE_TAX_DISCOUNT)
    private readonly taxDiscountRepo: InvoiceTaxDiscountRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_TERMS)
    private readonly schoolTermRepo: SchoolablePayTermRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_GROUPS)
    private readonly schoolGroupRepo: SchoolablePayGroupsRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_CLASSROOMS)
    private readonly classroomRepo: SchoolablePayClassroomsRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_K12_INVOICES)
    private readonly k12InvoiceModel: SchoolablePayK12InvoiceRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_INVOICE_ITEMS)
    private readonly schoolInvoiceItemModel: SchoolablePayInvoiceItemsRepository,
    @Inject(APP_REPOSITORIES.INVOICE_ITEMS)
    private readonly invoiceItemRepo: InvoiceItemsRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_STAFFS)
    private readonly schoolStaffRepo: SchoolablePayStaffRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_CLASSROOM_DISCOUNTS)
    private readonly schoolClassroomDiscountRepo: SchoolablePayClassroomDiscountRepository,
    private readonly invoiceDiscountService: InvoiceTaxDiscountService,
    private readonly authenticatorService: AuthenticatorService,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_INVOICE_EDIT_REQUEST)
    private readonly invoiceEditRequestModel: SchoolablePayInvoiceEditRequestRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_INVOICE_STAFF_PERMISSION)
    private readonly invoiceStaffPermissionModel: SchoolablePayInvoiceStaffPermissionRepository,
    private readonly invoiceItemService: InvoiceItemService,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_K12_INVOICE_PAYMENTS)
    private readonly k12InvoicePaymentRepo: SchoolablePayK12InvoicePaymentsRepository,
    private readonly walletTransactionService: WalletTransactionService,
    private readonly supabaseUploadService: SupabaseFileUploadService,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_STUDENT_FAMILY)
    private readonly studentFamilyRepo: SchoolablePayStudentFamilyRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepo: UserRepository,
    private readonly chatService: ChatService,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_INVOICE_PREFERENCE)
    private readonly schoolInvoicePreferenceModel: SchoolablePayInvoicePreferenceRepository,
    private readonly familyService: FamilyService,
    private readonly emailService: EmailService,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_FAMILIES)
    private readonly schoolFamilyRepo: SchoolablePayFamiliesRepository,
    private readonly userService: UserService,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_CLASSROOM_STUDENTS)
    private readonly schoolClassroomStudentRepo: SchoolablePayClassroomStudentsRepository,
  ) {}

  async createSchoolDiscount(
    params: CreateSchoolDiscountDto,
    schoolId: string,
  ) {
    const school = await this.schoolRepo.findOne({
      where: {
        id: schoolId,
        isDeleted: false,
      },
    });
    if (!school) throw new AppInputException('School does not exists.');
    return await this.invoiceDiscountService.create(
      {
        ...params,
        organizationId: school.orgId,
        type: InvoiceTaxDiscountTypes.DISCOUNT,
      },
      school.ownerId,
    );
  }

  async createOneTimeInvoice(params: CreateSchoolablePayOneTimeInvoiceDto) {
    const findStudent = await this.studentsRepo.findOne({
      where: {
        schoolableRegNumber: params.schoolableStudentReg,
      },
    });
    if (!findStudent) throw new AppInputException('Student does not exists.');

    const school = await this.schoolRepo.findByPk(findStudent.schoolId);
    if (!school) throw new AppInputException('School does not exits.');

    const validateCourse = await this.courseRepo.findOne({
      where: {
        id: params.courseId,
        schoolId: school.id,
      },
    });
    if (!validateCourse)
      throw new AppInputException('Invalid Course for this school.');

    const app = await this.appsService.getAppByLabel(
      APP_LABELS.SCHOOLABLEPAY_APP,
    );

    const activeSession = await this.sessionRepo.findOne({
      where: {
        schoolId: school.id,
        isActive: true,
      },
    });

    if (!activeSession) {
      if (!params.sessionId)
        throw new AppInputException(
          'No active session or no session selected for this invoice.',
        );

      const session = await this.sessionRepo.findOne({
        where: {
          id: params.sessionId,
          schoolId: school.id,
        },
      });
      if (!session)
        throw new AppInputException(
          'Session is not valid or does not belog to this school.',
        );
    } else {
      if (!params.sessionId) params.sessionId = activeSession.id;
    }

    if (school.schoolType == SchoolTypes.TERTIARY) {
      const activeSemester = await this.semesterRepo.findOne({
        where: {
          schoolId: school.id,
          isActive: true,
        },
      });

      if (!activeSemester) {
        if (!params.semesterId)
          throw new AppInputException(
            'No active semester or no semester selected for this invoice.',
          );

        const semester = await this.semesterRepo.findOne({
          where: {
            id: params.semesterId,
            schoolId: school.id,
          },
        });
        if (!semester)
          throw new AppInputException(
            'Semester is not valid or does not belog to this school.',
          );
      } else {
        if (!params.semesterId) params.semesterId = activeSemester.id;
      }
    }

    params.items = await Promise.all(
      params.items.map(async (item: CreateSchoolInvoiceItemDto | any) => {
        const productBelongToSchool =
          await this.schoolableProductRepository.findOne({
            where: {
              productId: item.productId,
              schoolId: school.id,
            },
          });
        if (!productBelongToSchool)
          throw new AppInputException(
            `Product with ID #${item.productId} does not belong to this school`,
          );
        const product = await this.productRepository.findByPk(item.productId);
        if (!product) throw new AppInputException('Product does not exists.');
        item.itemRate = Number(product.price);
        item.quantity = 1;
        return item;
      }),
    );

    const payload: CreateInvoiceDto | any = {
      ...params,
      invoiceDate: InvoiceDate(),
      dueDate: OneTimeInvoiceDueDate(),
      organizationId: school?.orgId,
      appId: app.id,
      issueTo: {
        type: CustomerTypes.USER,
        id: findStudent.userId,
      },
    };

    const invoice = await this.invoiceService.createInvoice(
      payload,
      findStudent.userId,
    );

    const schoolablePayId = await this.getSchoolInvoiceNextId(
      school.id,
      params.sessionId,
    );

    await this.schoolableInvoiceRepo.create({
      invoiceId: invoice.id,
      schoolId: school.id,
      courseId: params.courseId,
      studentId: findStudent.id,
      schoolablePayId,
      sessionAndSemesterInfo: {
        sessionId: params.sessionId ?? '',
        semesterId: params.semesterId ?? '',
      },
      schoolableStudentReg: params.schoolableStudentReg,
      // baseInvoice: params.baseInvoice ?? false,
    });

    return invoice;
  }

  async getStudentInvoices(studentId: string) {
    const invoices = await this.schoolableInvoiceRepo.findAll({
      where: {
        studentId,
      },
    });
    const responses = await Promise.all(
      invoices.map(async (row: SchoolablePayInvoicesModel) => {
        return await this.invoiceService.findInvoiceById(row.invoiceId);
      }),
    );
    return responses;
  }

  async getSchoolInvoiceNextId(schoolId: string, sessionId: string | any) {
    const schoolInvoice = await this.schoolableInvoiceRepo.findAll({
      where: {
        schoolId,
      },
      limit: 1,
      order: [['createdAt', 'DESC']],
    });

    const session = await this.sessionRepo.findByPk(sessionId);

    let nextSchoolPayId =
      'SP-' + session?.sessionName.replace(/[\s]+/g, '') + '-';

    if (schoolInvoice) {
      if (schoolInvoice.length > 0) {
        const response = schoolInvoice[0].dataValues;
        if (response.schoolablePayId != null) {
          const currentSchoolableId = response.schoolablePayId.split('-');
          const lastNumber = Number(currentSchoolableId.pop()) + 1;
          nextSchoolPayId + `${lastNumber}`;
        } else {
          nextSchoolPayId += '1';
        }
      }
    } else {
      nextSchoolPayId += '1';
    }

    return nextSchoolPayId;
  }

  async createInstalmentInvoice(
    params: CreateSchoolablePayInstalmentInvoiceDto,
  ) {
    if (params.numberOfInstalment < 1)
      throw new AppInputException(
        'Number of Instalment cannot be less than one.',
      );

    const findStudent = await this.studentsRepo.findOne({
      where: {
        schoolableRegNumber: params.schoolableStudentReg,
      },
    });
    if (!findStudent) throw new AppInputException('Student does not exists.');

    const school = await this.schoolRepo.findByPk(findStudent.schoolId);
    if (!school) throw new AppInputException('School does not exits.');

    const validateCourse = await this.courseRepo.findOne({
      where: {
        id: params.courseId,
        schoolId: school.id,
      },
    });
    if (!validateCourse)
      throw new AppInputException('Invalid Course for this school.');

    const app = await this.appsService.getAppByLabel(
      APP_LABELS.SCHOOLABLEPAY_APP,
    );

    const activeSession = await this.sessionRepo.findOne({
      where: {
        schoolId: school.id,
        isActive: true,
      },
    });

    if (!activeSession) {
      if (!params.sessionId)
        throw new AppInputException(
          'No active session or no session selected for this invoice.',
        );

      const session = await this.sessionRepo.findOne({
        where: {
          id: params.sessionId,
          schoolId: school.id,
        },
      });
      if (!session)
        throw new AppInputException(
          'Session is not valid or does not belog to this school.',
        );
    } else {
      if (!params.sessionId) params.sessionId = activeSession.id;
    }

    if (school.schoolType == SchoolTypes.TERTIARY) {
      const activeSemester = await this.semesterRepo.findOne({
        where: {
          schoolId: school.id,
          isActive: true,
        },
      });

      if (!activeSemester) {
        if (!params.semesterId)
          throw new AppInputException(
            'No active semester or no semester selected for this invoice.',
          );

        const semester = await this.semesterRepo.findOne({
          where: {
            id: params.semesterId,
            schoolId: school.id,
          },
        });
        if (!semester)
          throw new AppInputException(
            'Semester is not valid or does not belog to this school.',
          );
      } else {
        if (!params.semesterId) params.semesterId = activeSemester.id;
      }
    }

    let totalRate = 0;
    const items = await Promise.all(
      params.items.map(async (item: CreateSchoolInvoiceItemDto | any) => {
        const product = await this.productRepository.findByPk(item.productId);
        if (!product) throw new AppInputException('Product does not exists.');
        item.itemRate = Number(product.price);
        totalRate += item.itemRate;
        return item;
      }),
    );
    const afterBaseAmount =
      (totalRate - Number(params.baseAmount)) / (params.numberOfInstalment - 1);
    const newItemRate = afterBaseAmount / params.items.length;

    const payloads: any = [];

    const firstPaymentParams: any = {
      ...params,
      items: [...items].map((item) => {
        item.itemRate = params.baseAmount / items.length;
        item.quantity = 1;
        return item;
      }),
      invoiceDate: InvoiceDate(),
      dueDate: OneTimeInvoiceDueDate(),
      organizationId: school?.orgId,
      appId: app.id,
      issueTo: {
        type: CustomerTypes.USER,
        id: findStudent.userId,
      },
    };

    const invoiceCreated = [];

    const invoice = await this.invoiceService.createInvoice(
      firstPaymentParams,
      school.ownerId,
    );

    const schoolablePayId = await this.getSchoolInvoiceNextId(
      school.id,
      params.sessionId,
    );

    await this.schoolableInvoiceRepo.create({
      invoiceId: invoice.id,
      schoolId: school.id,
      courseId: params.courseId,
      studentId: findStudent.id,
      schoolablePayId,
      sessionAndSemesterInfo: {
        sessionId: params.sessionId ?? '',
        semesterId: params.semesterId ?? '',
      },
      schoolableStudentReg: params.schoolableStudentReg,
      baseInvoice: true,
    });

    invoiceCreated.push(invoice);

    for (let index = 1; index < params.numberOfInstalment; index++) {
      const nextItems: any = [];
      [...items].forEach((_item) => {
        _item.itemRate = newItemRate;
        _item.quantity = 1;
        nextItems.push(_item);
      });
      const nextPaymentParams = {
        ...params,
        items: nextItems,
      };
      const date = new Date();
      date.setMonth(date.getMonth() + index);
      payloads.push({
        ...nextPaymentParams,
        invoiceDate: InvoiceDate(date),
        dueDate: OneTimeInvoiceDueDate(date),
        numberOfInstalment: 0,
        baseAmount: 0,
        organizationId: school?.orgId,
        appId: app.id,
        issueTo: {
          type: CustomerTypes.USER,
          id: findStudent.userId,
        },
      });
    }

    await Promise.all(
      payloads.map(async (payload: any) => {
        const invoiceChild = await this.invoiceService.createInvoice(
          payload,
          school.ownerId,
        );

        const schoolablePayId = await this.getSchoolInvoiceNextId(
          school.id,
          params.sessionId,
        );

        await this.schoolableInvoiceRepo.create({
          invoiceId: invoiceChild.id,
          schoolId: school.id,
          courseId: params.courseId,
          studentId: findStudent.id,
          schoolablePayId,
          sessionAndSemesterInfo: {
            sessionId: params.sessionId ?? '',
            semesterId: params.semesterId ?? '',
          },
          schoolableStudentReg: params.schoolableStudentReg,
          baseInvoice: false,
        });

        invoiceCreated.push(invoiceChild);
        return invoice;
      }),
    );

    return invoiceCreated;
  }

  async payForInvoice(invoiceId: string) {
    const scpInvoice = await this.schoolableInvoiceRepo.findOne({
      where: {
        invoiceId,
      },
    });

    if (!scpInvoice)
      throw new AppInputException('SchoolablePay Invoice does not exists.');

    const invoice = await this.invoiceService.findInvoiceById(invoiceId);
    if (invoice.status == InvoiceStatus.PAID)
      throw new AppInputException('Invoice has been marked as paid.');

    const school = await this.schoolRepo.findByPk(scpInvoice.schoolId);
    const student = await this.studentsRepo.findByPk(scpInvoice.studentId);

    const schoolWallet = await this.walletRepo.findByPk(school?.walletId);

    const invoiceData = await this.invoiceService.getPrettyInvoiceData(invoice);

    const payload: any = {
      toAccountNumber: schoolWallet?.accountNumber,
      fromAccountNumber: student?.walletSnapshot.accountNumber,
      amount: invoiceData.total,
    };

    const accountNumber: any =
      student?.walletSnapshot.accountNumber;

    const balance = await this.accountService.accountBalance({
      accountNumber,
    });

    if (balance < payload.amount)
      throw new AppInputException('Insufficient wallet balance.');

    const walletTransfer = await this.walletService.walletToWalletTransfer(
      payload,
    );

    if (!walletTransfer.successful)
      throw new AppInputException('Wallet transfer to school failed.');

    await this.invoiceRepo.update(
      {
        status: InvoiceStatus.PAID,
      },
      {
        where: {
          id: invoice.id,
        },
      },
    );

    await this.schoolableInvoiceRepo.update(
      {
        transactionInfo: {
          txId: walletTransfer.txId,
          txRef: walletTransfer.txRef,
        },
        invoiceStatus: InvoiceStatus.PAID,
      },
      {
        where: {
          id: scpInvoice.id,
        },
      },
    );

    return walletTransfer;
  }

  async getSchoolInvoiceById(invoiceId: string, schoolId: string) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists.');
    const invoice = await this.invoiceService.findInvoiceById(invoiceId);
    const invoiceData = await this.invoiceService.getPrettyInvoiceData(invoice);
    const student = await this.studentsRepo.findOne({
      where: {
        userId: invoice.ownerId,
        schoolId,
      },
    });
    const family = {id: '', name: '', description: ''};
    const parent: any = {id: '', firstName: '', middleName: '', lastName: '', email: '', phoneNumber: ''};
    let session: any = {};
    let term: any = {};
    if (!student) throw new AppInputException('Student does not match school');
    const studentFamily = await this.studentFamilyRepo.findOne({
      where: {
        studentId: student.id,
        schoolId,
      },
    });
    if (studentFamily) {
      const findParent = await this.userRepo.findByPk(studentFamily.parentId);
      if (findParent) {
        parent.id = studentFamily.parentId,
        parent.firstName = findParent.firstName;
        parent.middleName = findParent.middleName;
        parent.lastName = findParent.lastName;
        parent.email = findParent.emailAddress;
        parent.phoneNumber = findParent.phoneNumber;
      }

      const getFamily = await this.familyService.getById(studentFamily.familyId);
      if (getFamily) {
        family.id = getFamily.id;
        family.name = getFamily.familyName;
        family.description = getFamily.familyDescription;
      }
    }
    invoiceData.owner = {
      ...invoiceData.owner,
      family,
      student,
      parent,
    };

    const k12Invoice = await this.k12InvoiceModel.findOne({
      where: {
        schoolId,
        invoiceId,
      },
    });

    if (k12Invoice) {
      const sessionAndTermInfo = k12Invoice.sessionAndTermInfo;
      session = sessionAndTermInfo.session;
      term = sessionAndTermInfo.term;
    }

    invoiceData.session = session;
    invoiceData.term = term;

    return invoiceData;
  }

  @OnEvent('schoolable.wallet.transaction')
  async emitTransactionEvent(params: {
    type: 'debit' | 'credit';
    txRef: string;
    walletId: string;
    amount?: number;
    narration?: string;
  }): Promise<void> {
    if (params.type == 'credit') {
      const schoolFamily = await this.schoolFamilyRepo.findOne({
        where: {
          walletId: params.walletId,
        },
      });
      if (schoolFamily) {
        const school = await this.schoolRepo.findByPk(schoolFamily.schoolId);
        if (!school) return;
        // get family students
        const familyStudents = await this.studentFamilyRepo.findAll({
          where: {
            familyId: schoolFamily.familyId,
            schoolId: school?.id
          }
        });
        if (familyStudents.length > 0) {
          const students = familyStudents.map((student: any) => {
            return student.studentId;
          });

          const k12Invoices = await this.k12InvoiceModel.findAll({
            where: {
              studentId: {
                [Op.in] : students,
              },
              schoolId: school.id,
              invoicePaid: false,
            },
            order: [['createdAt', 'ASC']]
          });

          if (k12Invoices.length > 0) {

            k12Invoices.map((record: any) => {
              this.manuallyChargeK12Invoice({
                invoiceId: record.invoiceId,
                chargeFromWallet: true,
              }, school.id).then(async (res: any) => {
                if (res.successful) {
                  // send message to parents.
                  if (res.familyId) {
                    const parents = await this.familyService.getFamilyParents(res.familyId);
                    const amount = Number(res.paid);

                    for (const record of parents) {
                      if (record.userId) {
                        const user = await this.userService.findById(record.userId);
                        if (!user) continue;
                        this.sendInvoiceMessageToParent({
                          parentUser: user,
                          amount,
                          student: res.student,
                          school: res.school,
                          balance: res.balance,
                        }).catch((err)=>{
                          this.logger.error(err);
                        });
                      }
                    }
                  }
                }
              }).catch((err) => {
                this.logger.log('K12 auto payment invoice error');
                this.logger.error(err);
              })
            })
          }

        }
        
      } else {
        // applies for tetiary schools.
        const student = await this.studentsRepo.findOne({
          where: {
            walletId: params.walletId,
          },
        });
        if (!student) return;
        const school = await this.schoolRepo.findByPk(student.schoolId);
        if (!school) return;

        const hasUnpaidInvoice = await this.invoiceRepo.findAll({
          where: {
            issueToId: student.userId,
            status: InvoiceStatus.PENDING,
            ownerId: school.ownerId,
          },
        });

        if (hasUnpaidInvoice) {
          const invoiceEligibleForPayments = hasUnpaidInvoice.filter(
            (invoice: InvoiceModel) => {
              const invoiceDate = Number(invoice.invoiceDate);
              const dueDate = Number(invoice.invoiceDueDate);
              const currentDate = new Date().getTime();

              if (currentDate >= invoiceDate || currentDate <= dueDate)
                return invoice;
            },
          );

          if (
            Array.isArray(invoiceEligibleForPayments) &&
            invoiceEligibleForPayments.length > 0
          ) {
            for (const invoice of invoiceEligibleForPayments) {
              const scpInvoice = await this.schoolableInvoiceRepo.findOne({
                where: {
                  invoiceId: invoice.id,
                },
              });

              if (scpInvoice) {
                try {
                  this.logger.verbose(
                    `Attempting to pay for student invoice #${invoice.invoiceNumber} after credit event is triggered.`,
                  );
                  await this.payForInvoice(invoice.id);
                } catch (e) {
                  this.logger.error(e.message);
                  break;
                }
              }
            }
          }
        }
      }
    } else {
      // todo
    }
  }

  async attachDiscount(
    params: AttachSchoolInvoiceDiscountDto,
    schoolId: string,
  ) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists.');
    const discount = await this.taxDiscountRepo.findOne({
      where: {
        id: params.discountId,
        organizationId: school.orgId,
        type: InvoiceTaxDiscountTypes.DISCOUNT,
        isDeleted: false,
      },
    });
    if (!discount)
      throw new AppInputException('Discount does not exists for this school.');

    const attachDiscount = async (term: any) => {
      const payload: any = {
        schoolId: school.id,
        termId: term.id,
        discountId: discount.id,
        discountApplied: false,
      };
      if (params.groupId) payload.groupId = params.groupId;
      if (params.classroomId) payload.classroomId = params.classroomId;

      if (!params.groupId && !params.classroomId)
        throw new AppInputException('GroupId or ClassroomId missing.');

      // verify group
      if (params.groupId) {
        const group = await this.schoolGroupRepo.findOne({
          where: {
            id: params.groupId,
            schoolId: school.id,
            isDeleted: false,
          },
        });
        if (!group)
          throw new AppInputException('School group does not exists.');
        payload.type = 'group';
      }

      // verify classroom
      if (params.classroomId) {
        const classroom = await this.classroomRepo.findOne({
          where: {
            id: params.classroomId,
            schoolId: school.id,
          },
        });
        if (!classroom)
          throw new AppInputException('School classroom does not exists.');
        payload.type = 'classroom';
      }

      payload.discountApplied = true;

      const attachment = await this.schoolProductDiscountRepo.findOne({
        where: payload,
      });
      if (attachment)
        throw new AppInputException(
          'Discount attachment already exists with the same record.',
        );
      const response = await this.schoolProductDiscountRepo.create(payload);
      return response;
    };

    let response: any = [];

    if (Array.isArray(params.termId)) {
      response = await Promise.all(
        params.termId.map(async (termId: string) => {
          const term = await this.schoolTermRepo.findOne({
            where: {
              id: termId,
              schoolId: school.id,
            },
          });
          if (!term)
            throw new AppInputException('Term does not exists for this school');
          return await attachDiscount(term);
        }),
      );
    }

    return response;
  }

  async removeDiscountAttachment(attachmentId: string, schoolId: string) {
    const attachment = await this.schoolProductDiscountRepo.findOne({
      where: {
        id: attachmentId,
        schoolId,
      },
    });
    if (!attachment)
      throw new AppInputException('Discount attachment does not exists.');
    await this.schoolProductDiscountRepo.destroy({
      where: {
        id: attachmentId,
      },
    });
    return attachment;
  }

  async attachClassroomDiscount(
    params: AttachClassroomDiscountDto,
    schoolId: string,
  ) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists.');
    const discount = await this.taxDiscountRepo.findOne({
      where: {
        id: params.discountId,
        organizationId: school.orgId,
        type: InvoiceTaxDiscountTypes.DISCOUNT,
        isDeleted: false,
      },
    });
    if (!discount)
      throw new AppInputException('Discount does not exists for this school.');
    if (params.terms.length == 0)
      throw new AppInputException('Term cannot be empty');
    // validate session
    const session = await this.sessionRepo.findOne({
      where: {
        id: params.sessionId,
        schoolId,
      },
    });
    if (!session)
      throw new AppInputException('Session does not exists for this school.');
    // validate term
    for (const term of params.terms) {
      const termExists = await this.schoolTermRepo.findOne({
        where: {
          schoolId,
          sessionId: params.sessionId,
          id: term,
        },
      });
      if (!termExists)
        throw new AppInputException(
          `Term (${term}) does not exists for this school and session.`,
        );
      const payload: any = {
        schoolId,
        classroomId: params.classroomId,
        discountId: params.discountId,
        sessionId: params.sessionId,
        termId: term,
      };
      // create discount
      const discountExists = await this.schoolClassroomDiscountRepo.findOne({
        where: payload,
      });
      if (!discountExists) {
        payload.discountSnapshot = discount;
        await this.schoolClassroomDiscountRepo.create(payload);
      }
    }
    return await this.schoolClassroomDiscountRepo.findAll({
      where: {
        schoolId,
        classroomId: params.classroomId,
        discountId: params.discountId,
        sessionId: params.sessionId,
      },
    });
  }

  async listClassroomDiscounts(
    params: {
      queryInput: HttpFullQuery;
      classroomId: string;
    },
    schoolId: string,
  ) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists.');

    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      $and: [
        {
          classroomId: params.classroomId,
          schoolId,
        },
      ],
    });

    params.queryInput = mergedInput;

    if (params.queryInput.filterWithJoin) {
      const filter: Record<string, any> = {
        filter: params.queryInput.filterWithJoin.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.schoolClassroomDiscountRepo
        .query(filter)
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      const filter: Record<string, any> = {
        filter: params.queryInput.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.schoolClassroomDiscountRepo.query(filter).execute();
    }
  }

  async removeClassroomDiscount(id: string, schoolId: string) {
    const classroomDiscount = await this.schoolClassroomDiscountRepo.findOne({
      where: {
        id,
        schoolId,
      },
    });
    if (!classroomDiscount)
      throw new AppInputException('Classroom Discount does not exists.');
    await this.schoolClassroomDiscountRepo.sequelizeInstance.query(
      `DELETE FROM schoolable_pay_classroom_discounts WHERE id = '${id}'`,
    );
    return classroomDiscount;
  }

  // ...
  async generateClassroomInvoice(
    params: CreateSchoolablePayK12InvoiceDto,
    schoolId: string,
  ) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exits.');

    // check student using the student id
    const student = await this.studentsRepo.findOne({
      where: {
        id: params.studentId,
        schoolId,
      },
    });

    if (!student)
      throw new AppInputException('Student does not exists for this school.');

    // check classroom
    const classroom = await this.classroomRepo.findOne({
      where: {
        schoolId: school.id,
        id: params.classroomId,
      },
    });

    if (!classroom)
      throw new AppInputException('Classroom does not exists for this school.');

    // check term
    const term = await this.schoolTermRepo.findOne({
      where: {
        schoolId: school.id,
        id: params.termId,
      },
    });

    if (!term)
      throw new AppInputException('Term does not exists for this school.');

    // check session
    const session = await this.sessionRepo.findOne({
      where: {
        schoolId: school.id,
        id: params.sessionId,
      },
    });

    if (!session)
      throw new AppInputException('Session does not exists for this school.');

    const app = await this.appsService.getAppByLabel(
      APP_LABELS.SCHOOLABLEPAY_APP,
    );

    if (school.schoolType != SchoolTypes.K12)
      throw new AppInputException(
        'This service can only be utilized by a k-12 school',
      );

    if (params.items) {
      params.items = await Promise.all(
        params.items.map(async (item: CreateSchoolInvoiceItemDto | any) => {
          const productBelongToSchool =
            await this.schoolableProductRepository.findOne({
              where: {
                productId: item.productId,
                schoolId: school.id,
              },
            });
          if (!productBelongToSchool)
            throw new AppInputException(
              `Product with ID #${item.productId} does not belong to this school`,
            );
          const product = await this.productRepository.findByPk(item.productId);
          if (!product) throw new AppInputException('Product does not exists.');
          item.itemRate = Number(product.price);
          item.quantity = 1;

          // check product discount.
          const productDiscount = await this.schoolProductDiscountRepo.findOne({
            where: {
              schoolId,
              productId: product.id,
              type: 'classroom',
              classroomId: params.classroomId,
              termId: params.termId,
            },
          });
          if (productDiscount) {
            item.overallDiscountId = productDiscount.discountId;
          }
          return item;
        }),
      );
    } else {
      const products = await this.schoolProductDiscountRepo.findAll({
        where: {
          classroomId: params.classroomId,
          termId: params.termId,
          schoolId,
        },
      });
      if (products.length == 0) throw new AppInputException('No products. Please attach products');
      params.items = [];
      for (const row of products) {
        const item: CreateSchoolInvoiceItemDto | any = {};
        const product = await this.productRepository.findByPk(row.productId);
        if (!product) throw new AppInputException('Product does not exists.');
        item.itemRate = Number(product.price);
        item.quantity = 1;
        item.productId = row.productId;
        item.itemDetails = product.name;

        // check product discount.
        const productDiscount = await this.schoolProductDiscountRepo.findOne({
          where: {
            schoolId,
            productId: product.id,
            type: 'classroom',
            classroomId: params.classroomId,
            termId: params.termId,
          },
        });
        if (productDiscount) {
          item.overallDiscountId = productDiscount.discountId;
        }
        params.items.push(item);
      } 
    }

    const payload: CreateInvoiceDto | any = {
      ...params,
      invoiceDate: InvoiceDate(),
      dueDate: OneTimeInvoiceDueDate(),
      organizationId: school?.orgId,
      appId: app.id,
    };

    // get discount attached to classroom
    const classroomDiscount = await this.schoolClassroomDiscountRepo.findOne({
      where: {
        schoolId,
        classroomId: classroom.id,
        sessionId: session.id,
        termId: term.id,
      },
    });

    if (classroomDiscount && !payload.overallDiscountId) {
      payload.overallDiscountId = classroomDiscount.discountId;
    }

    const invoice = await this.invoiceService.createInvoice(
      payload,
      student.userId,
    );

    const schoolablePayId = await this.getSchoolInvoiceNextId(
      school.id,
      params.sessionId,
    );

    const createInvoice: any = {
      invoiceId: invoice.id,
      schoolId: school.id,
      classroomId: params.classroomId,
      sessionId: params.sessionId,
      termId: params.termId,
      schoolablePayId,
      studentId: params.studentId,
      sessionAndTermInfo: {
        session,
        term,
      },
    };

    await this.k12InvoiceModel.create(createInvoice);

    this.autoLinkInvoiceItem(invoice.id, school.id).then(() => {
      this.logger.log('Invoice items linked successfully.');
    });

    // set default invoice preference
    this.schoolInvoicePreferenceModel.create({
      schoolId: school.id,
      invoiceId: invoice.id,
      invoiceCharge: SchoolInvoiceChargeEnum.THE_CUSTOMER,
      paymentReminder: SchoolInvoicePaymentReminderEnum.ONCE_A_MONTH,
    }).then(()=>{console.log('Invoice preference created successfully')});

    return invoice;
  }

  async generateBulkClassroomInvoice(
    params: CreateBulkSchoolablePayK12InvoiceDto,
    schoolId: string,
  ) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exits.');

    // validate students from params.students in a for loop, also check if student belongs to the school and the classroom. Use schoolClassroomStudentRepo to check if the student exists for that classroom
    const students = await Promise.all(
      params.students.map(async (studentId: string) => {
        const student = await this.studentsRepo.findOne({
          where: {
            id: studentId,
            schoolId,
          },
        });
        if (!student)
          throw new AppInputException(
            `Student with ID #${studentId} does not belong to this school`,
          );
        const classroom = await this.classroomRepo.findOne({
          where: {
            schoolId: school.id,
            id: params.classroomId,
          },
        });
        if (!classroom)
          throw new AppInputException(
            `Classroom with ID #${params.classroomId} does not belong to this school`,
          );
        const studentBelongsToClassroom = await this.schoolClassroomStudentRepo.findOne({
          where: {
            studentId,
            classroomId: params.classroomId,
          },
        });
        if (!studentBelongsToClassroom)
          throw new AppInputException(
            `Student with ID #${studentId} does not belong to classroom with ID #${params.classroomId}`,
          );
        return student;
      }),
    );

    // check if students is not empty and has at least one student
    if (students.length == 0)
      throw new AppInputException('No students. Please add students.');

    const invoices = await Promise.all(students.map(async (student: any) => {
      const invoice = await this.generateClassroomInvoice({
        studentId: student.id,
        classroomId: params.classroomId,
        termId: params.termId,
        sessionId: params.sessionId,
        items: params.items,
        invoiceSubject: params.invoiceSubject,
        term: params.term,
      }, school.id);
      return invoice;
    }));

    return invoices;
  }

  async listInvoiceByProductId(productId: string, schoolId: string) {
    const items = await this.schoolInvoiceItemModel.findAll({
      where: {
        productId,
        schoolId,
      },
    });
    if (items.length == 0) return [];
    const invoices: any = {};
    items.forEach((item) => {
      invoices[item.invoiceId] = item;
    });
    const invoiceIds = Object.keys(invoices);
    if (invoiceIds.length == 0) return [];
    const invoiceList = await Promise.all(
      invoiceIds.map(async (invoiceId) => {
        const invoice = await this.invoiceRepo.sequelizeInstance.query(
          `SELECT * FROM invoices WHERE id = '${invoiceId}'`,
        );
        return invoice;
      }),
    );
    return invoiceList;
  }

  async updateClassroomInvoice(
    params: UpdateSchoolabkePayK12InvoiceDto,
    invoiceId: string,
    schoolId: string,
  ) {
    const { staff } = await this.validateSchoolAndStaff({
      schoolId,
      staffId: params.staffId,
    });

    const canRequest = await this.invoiceStaffPermissionModel.findOne({
      where: {
        staffId: params.staffId,
        schoolId,
        canRequestUpdate: true,
      },
    });

    const invoice = await this.invoiceRepo.findByPk(invoiceId);

    if (!invoice) throw new AppInputException('Invoice does not exists');

    const invoiceIsDraft = invoice.status == 'draft' ? true : false;

    if (!invoiceIsDraft) {
      if (staff.role == SchoolablePayStaffRoles.OWNER) {
        if (!params.otpToken)
          throw new AppInputException(
            'Missing 2FA Token to authorize this request.',
          );
        const verified = await this.authenticatorService.verify2FA({
          userId: staff.userId,
          token: params.otpToken,
        });
        if (!verified)
          throw new AppInputException('Invalid OTP token. Expired or invalid.');
      } else {
        if (!canRequest) {
          throw new AppInputException(
            'Permission denied. You can not initiate a request to edit an invoice.',
          );
        }
      }
    }

    const k12Invoice = await this.k12InvoiceModel.findOne({
      where: {
        schoolId,
        invoiceId,
        classroomId: params.classroomId,
      },
    });

    if (!k12Invoice)
      throw new AppInputException(
        'This classroom invoice does not exists for this school.',
      );

    const sessionAndTermInfo: { session: object; term: object } =
      k12Invoice.sessionAndTermInfo;

    if (params.termId && params.termId != k12Invoice.termId) {
      // check term
      const term = await this.schoolTermRepo.findOne({
        where: {
          schoolId,
          id: params.termId,
        },
      });

      if (!term)
        throw new AppInputException('Term does not exists for this school.');

      sessionAndTermInfo.term = term;
    }

    if (params.sessionId && params.sessionId != k12Invoice.sessionId) {
      // check session
      const session = await this.sessionRepo.findOne({
        where: {
          schoolId,
          id: params.sessionId,
        },
      });

      if (!session)
        throw new AppInputException('Session does not exists for this school.');

      sessionAndTermInfo.session = session;
    }

    const school = await this.schoolRepo.findByPk(schoolId);

    if (!school) throw new AppInputException('School does not exists.');

    if (invoiceIsDraft) {

      k12Invoice.sessionId = params.sessionId ?? k12Invoice.sessionId;
      k12Invoice.termId = params.termId ?? k12Invoice.termId;
      k12Invoice.classroomId = params.classroomId ?? k12Invoice.classroomId;

      k12Invoice.sessionAndTermInfo = sessionAndTermInfo;

      await this.invoiceService.updateInvoice(k12Invoice.invoiceId, params);

      await k12Invoice.save();

      return { approved: true };

    } else {
      // store request
      const editRequest = await this.invoiceEditRequestModel.create({
        schoolId,
        invoiceId,
        userId: staff.userId,
        payload: params,
      });

      // can skip approval
      if (staff.role == SchoolablePayStaffRoles.OWNER) {
        // make edit
        await this.updateK12InvoiceByApproval({
          requestId: editRequest.id,
          staffId: staff.id,
        });
        return { approved: true };
      }
    }

    return { approved: false };
  }

  async staffInvoicePermission(
    params: CreateStaffInvoicePermissionDto,
    schoolId: string,
  ) {
    await this.validateSchoolAndStaff({
      schoolId,
      staffId: params.staffId,
    });

    let permission = await this.invoiceStaffPermissionModel.findOne({
      where: {
        schoolId,
        staffId: params.staffId,
      },
    });

    if (!permission) {
      permission = await this.invoiceStaffPermissionModel.create({
        schoolId,
        staffId: params.staffId,
        canApprove: params.canApprove,
        canRequestUpdate: params.canRequestUpdate,
        canUpdate: params.canUpdate,
        canDelete: params.canDelete,
      });
    } else {
      permission.canApprove = params.canApprove;
      permission.canRequestUpdate = params.canRequestUpdate;
      permission.canUpdate = params.canUpdate;
      permission.canDelete = params.canDelete;
      await permission.save();
    }

    return permission;
  }

  async approveInvoiceEditRequest(
    params: ApproveInvoiceEditRequestDto,
    schoolId: string,
  ) {
    const { staff } = await this.validateSchoolAndStaff({
      schoolId,
      staffId: params.staffId,
    });

    const canApprove = await this.invoiceStaffPermissionModel.findOne({
      where: {
        staffId: params.staffId,
        schoolId,
        canApprove: true,
      },
    });

    if (!canApprove && staff.role !== SchoolablePayStaffRoles.OWNER)
      throw new AppInputException(
        'Permission denied. You cannot approve invoice requests.',
      );

    // check edit request
    const editRequest = await this.invoiceEditRequestModel.findOne({
      where: {
        invoiceId: params.invoiceId,
        schoolId,
      },
    });
    if (!editRequest)
      throw new AppInputException(
        'Sorry, we could not find an edit request on this invoice for this school.',
      );

    if (editRequest.approved)
      throw new AppInputException(
        'Invoice approved by an authorized member of your organization.',
      );

    // check token
    const verified = await this.authenticatorService.verify2FA({
      userId: staff.userId,
      token: params.otpToken,
    });
    if (!verified)
      throw new AppInputException('Invalid OTP token. Expired or invalid.');

    // approve invoice
    await this.updateK12InvoiceByApproval({
      requestId: editRequest.id,
      staffId: staff.id,
    });

    return { approved: true };
  }

  async achieveK12SchoolInvoice(
    params: AchieveSchoolInvoiceDto,
    schoolId: string,
  ) {
    const { staff } = await this.validateSchoolAndStaff({
      schoolId,
      staffId: params.staffId,
    });

    const canUpdate = await this.invoiceStaffPermissionModel.findOne({
      where: {
        staffId: staff.id,
        schoolId,
        canUpdate: true,
      },
    });

    if (!canUpdate && staff.role !== SchoolablePayStaffRoles.OWNER)
      throw new AppInputException(
        'Permission denied. You cannot achieve this invoice.',
      );

    const invoice = await this.k12InvoiceModel.findOne({
      where: {
        invoiceId: params.invoiceId,
        schoolId,
      },
    });

    if (!invoice)
      throw new AppInputException('Invoice does not exists for this school');

    if (!invoice.isAchieved) {
      invoice.isAchieved = true;
      invoice.achievedBy = staff.id;
      await invoice.save();
    }

    return invoice;
  }

  async generateInvoicePdf(invoiceId: string) {
    const invoice = await this.invoiceRepo.findByPk(invoiceId);
    if (!invoice) throw new AppInputException('Invoice does not exists.');
    const pdf = await this.invoiceService.generatePdfAndUpload(invoice);
    return pdf;
  }

  async listStudentInvoiceBySessionOrTerm(
    params: {
      queryInput: HttpFullQuery;
      sessionId?: string;
      studentId: string;
      termId?: string;
    },
    schoolId: string,
  ): Promise<PaginatedResponseWithJoins<SchoolablePayK12InvoicesModel>> {
    const condition: any = {};
    if (params.sessionId) condition.sessionId = params.sessionId;
    if (params.termId) condition.termId = params.termId;
    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      $and: [
        {
          studentId: params.studentId,
          schoolId,
          ...condition,
        },
      ],
    });

    params.queryInput = mergedInput;

    if (params.queryInput.filterWithJoin) {
      const filter: Record<string, any> = {
        filter: params.queryInput.filterWithJoin.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.k12InvoiceModel
        .query(filter)
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      const filter: Record<string, any> = {
        filter: params.queryInput.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.k12InvoiceModel.query(filter).execute();
    }
  }

  async aggregateInvoice(params: AggregateSchoolInvoiceDto, schoolId: string) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists.');
    const condition: any = {};
    if (params.sessionId) condition.sessionId = params.sessionId;
    if (params.termId) condition.termId = params.termId;
    if (params.isPaid) condition.invoicePaid = params.isPaid;
    const invoices = await this.k12InvoiceModel.findAll({
      where: {
        schoolId,
        ...condition,
      },
    });

    const aggregate = { totalAmount: 0, totalDiscount: 0 };

    if (invoices.length > 0) {
      await Promise.all(
        invoices.map(async (K12Invoice: SchoolablePayK12InvoicesModel) => {
          const [getInvoice] = await this.schoolRepo.sequelizeInstance.query(
            `SELECT overall_discount FROM invoices WHERE id = '${K12Invoice.invoiceId}'`,
          );
          if (getInvoice.length > 0) {
            const invoice: any = getInvoice[0];
            const overallDiscount = JSON.parse(invoice.overall_discount);
            const items = await this.invoiceItemService.getInvoiceItems(
              invoice.id,
            );
            let discount = 0,
              subTotal = 0,
              total = 0;

            items.forEach((item) => {
              subTotal += item.subTotal;
            });

            if (overallDiscount.value && overallDiscount.value != 0) {
              if (
                overallDiscount.valueType ==
                InvoiceTaxDiscountValueTypes.PERCENTAGE
              ) {
                discount = (overallDiscount.value * subTotal) / 100;
              } else {
                discount = overallDiscount.value;
              }
            }

            total = subTotal - discount;

            aggregate.totalAmount += total;
            aggregate.totalDiscount += discount;
          }
        }),
      );
    }

    return aggregate;
  }

  async getTransactionOnPaidInvoice(params: {
    invoiceId: string;
    queryInput: HttpFullQuery;
  }, schoolId: string) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists.');
    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      $and: [
        {
          invoiceId: params.invoiceId,
          schoolId,
        },
      ],
    });

    params.queryInput = mergedInput;

    if (params.queryInput.filterWithJoin) {
      const filter: Record<string, any> = {
        filter: params.queryInput.filterWithJoin.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.k12InvoicePaymentRepo
        .query(filter)
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      const filter: Record<string, any> = {
        filter: params.queryInput.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.k12InvoicePaymentRepo.query(filter).execute();
    }
  }

  async getInvoiceAnalytics(
    params: SchoolInvoiceAnalyticsDto,
    schoolId: string,
  ) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists.');
    const condition: any = {};
    if (params.sessionId) condition.sessionId = params.sessionId;
    if (params.termId) condition.termId = params.termId;
    const invoices = await this.k12InvoiceModel.findAll({
      where: {
        schoolId,
        ...condition,
      },
    });

    const summary = {
      totalInvoices: invoices.length,
      totalAmount: 0,
      totalOutstanding: 0,
      totalPaid: 0,
    };

    if (invoices.length > 0) {
      await Promise.all(
        invoices.map(async (K12Invoice: SchoolablePayK12InvoicesModel) => {
          const [getInvoice] = await this.schoolRepo.sequelizeInstance.query(
            `SELECT overall_discount FROM invoices WHERE id = '${K12Invoice.invoiceId}'`,
          );
          if (getInvoice.length > 0) {
            const invoice: any = getInvoice[0];
            const overallDiscount = JSON.parse(invoice.overall_discount);
            const items = await this.invoiceItemService.getInvoiceItems(
              invoice.id,
            );
            let discount = 0,
              subTotal = 0,
              total = 0;

            items.forEach((item) => {
              subTotal += item.subTotal;
            });

            if (overallDiscount.value && overallDiscount.value != 0) {
              if (
                overallDiscount.valueType ==
                InvoiceTaxDiscountValueTypes.PERCENTAGE
              ) {
                discount = (overallDiscount.value * subTotal) / 100;
              } else {
                discount = overallDiscount.value;
              }
            }

            total = subTotal - discount;

            summary.totalAmount += total;

            const [paidInvoices] =
              await this.schoolRepo.sequelizeInstance.query(
                `SELECT amount_paid FROM schoolable_pay_k12_invoice_payments WHERE invoice_id = '${K12Invoice.invoiceId}'`,
              );
            if (paidInvoices.length > 0) {
              for (const paidInvoice of paidInvoices) {
                const invoiceTransaction: any = paidInvoice;
                summary.totalPaid += Number(invoiceTransaction.amount_paid);
              }
            }
          }
        }),
      );

      summary.totalOutstanding = summary.totalAmount - summary.totalPaid;
    }

    return summary;
  }

  async generateClassroomInvoicePdf(classroomId: string, schoolId: string) {
    const k12Invoices = await this.k12InvoiceModel.findAll({
      where: {
        classroomId,
        schoolId,
      },
    });
    if (k12Invoices.length == 0)
      throw new AppInputException('There are no invoices for this classroom');

    const zip = new AdmZip();
    const pdfFilePaths = [];

    for (const invoice of k12Invoices) {
      const getInvoice = await this.invoiceService.findInvoiceById(
        invoice.invoiceId,
      );
      const [getStudent] = await this.studentsRepo.sequelizeInstance.query(
        `SELECT school_reg_number FROM schoolable_pay_students WHERE id = '${invoice.studentId}'`,
      );
      const student: any = getStudent[0];
      const invoiceFile = await this.invoiceService.generatePdfAndUpload(
        getInvoice,
        { upload: false, prefix: 'CLASSROOM-' + student.school_reg_number },
      );

      // push to file paths so we can delete after ziping
      pdfFilePaths.push(invoiceFile);
    }

    if (pdfFilePaths.length > 0) {
      pdfFilePaths.forEach((filePath: string) => {
        if (fs.existsSync(filePath)) {
          zip.addLocalFile(filePath);
        }
      });
    }

    const zipBuffer = zip.toBuffer();

    if (pdfFilePaths.length > 0) {
      pdfFilePaths.forEach((filePath: string) => {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
    }

    const clientInstance = this.supabaseUploadService.getClientInstance();

    const zipFileName = 'classroom-invoices-' + Date.now() + '.zip';
    const bucketName = 'classroom-invoices';

    this.logger.debug(`Started upload process to bucket`);
    const upload: any = await clientInstance.storage
      .from(bucketName)
      .upload(`/${zipFileName}`, zipBuffer, {
        contentType: 'application/zip',
        upsert: true,
      });

    if (upload.data !== null) {
      this.logger.debug('Completed upload process to bucket');
      const url = clientInstance.storage
        .from(bucketName)
        .getPublicUrl(upload.data.path);

      fs.unlinkSync(zipFileName);
      return url.data.publicUrl;
    } else {
      this.logger.debug('Upload process failed.');
      this.logger.error(upload.error);
    }
  }

  async listClassroomInvoices(
    params: {
      queryInput: HttpFullQuery;
      sessionId?: string;
      classroomId: string;
      termId?: string;
    },
    schoolId: string,
  ): Promise<PaginatedResponseWithJoins<SchoolablePayK12InvoicesModel>> {
    const condition: any = {};
    if (params.sessionId) condition.sessionId = params.sessionId;
    if (params.termId) condition.termId = params.termId;
    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      $and: [
        {
          classroomId: params.classroomId,
          schoolId,
          ...condition,
        },
      ],
    });

    params.queryInput = mergedInput;

    if (params.queryInput.filterWithJoin) {
      const filter: Record<string, any> = {
        filter: params.queryInput.filterWithJoin.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.k12InvoiceModel
        .query(filter)
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      const filter: Record<string, any> = {
        filter: params.queryInput.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.k12InvoiceModel.query(filter).execute();
    }
  }

  async listInvoicesBySessionOrTerm(
    params: {
      queryInput: HttpFullQuery;
      sessionId?: string;
      termId?: string;
    },
    schoolId: string,
  ): Promise<PaginatedResponseWithJoins<SchoolablePayK12InvoicesModel>> {
    const condition: any = {};
    if (params.sessionId) condition.sessionId = params.sessionId;
    if (params.termId) condition.termId = params.termId;
    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      $and: [
        {
          schoolId,
          ...condition,
        },
      ],
    });

    params.queryInput = mergedInput;

    if (params.queryInput.filterWithJoin) {
      const filter: Record<string, any> = {
        filter: params.queryInput.filterWithJoin.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.k12InvoiceModel
        .query(filter)
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      const filter: Record<string, any> = {
        filter: params.queryInput.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.k12InvoiceModel.query(filter).execute();
    }
  }

  async triggerK12InvoiceDebtReminder(schoolId: string) {
    const k12Invoices = await this.k12InvoiceModel.findAll({
      where: {
        schoolId,
        invoicePaid: false,
      },
    });
    const school = await this.schoolRepo.findByPk(schoolId);
    if (k12Invoices.length > 0) {
      const runReminder = async () => {
        for (const k12Invoice of k12Invoices) {
          // get invoice
          const invoice = await this.invoiceService.findInvoiceById(
            k12Invoice.invoiceId,
          );
          const invoiceInfo = await this.invoiceService.getPrettyInvoiceData(
            invoice,
          );
          // get total paid
          const [invoicePayments] =
            await this.invoiceRepo.sequelizeInstance.query(
              `SELECT amount_paid FROM schoolable_pay_k12_invoice_payments WHERE invoice_id = '${k12Invoice.invoiceId}'`,
            );
          let amountPaid = 0;
          if (invoicePayments.length > 0) {
            for (const invoicePayment of invoicePayments) {
              const transaction: any = invoicePayment;
              amountPaid += Number(transaction.amount_paid);
            }
          }
          if (amountPaid < invoiceInfo.total) {
            // get student info
            const student = await this.studentsRepo.findByPk(
              k12Invoice.studentId,
            );
            // get student parent
            const studentFamily = await this.studentFamilyRepo.findOne({
              where: {
                studentId: student?.id,
              },
            });
            // get parent info
            const parent = await this.userRepo.findByPk(
              studentFamily?.parentId,
            );
            if (parent) {
              // get balance
              const balance = invoiceInfo.total - amountPaid;
              const date = new Date();
              const childName: any = `${student?.firstName} ${student?.surname}`;
              // send reminder
              const message = [
                `💰 Invoice Payment Reminder`,
                '',
                'Hello,',
                ' ',
                `Your child *${childName}* has an outstanding invoice payment of *₦${new Intl.NumberFormat().format(
                  balance,
                )}*`,
                `Balance: *₦${new Intl.NumberFormat().format(balance)}*`,
                `Date: ${date.toDateString()}.`,
                `School: ${school?.schoolName}`,
                '',
                'Please contact us if you have questions.',
                'This is an automated reminder. And would stop once invoice is cleared.',
                '',
                'Best regards,',
                'Idbanc Team 💚',
              ];
              if (parent.phoneNumber) {
                await this.chatService.sendWhatsAppMessage(
                  parent?.phoneNumber,
                  this.chatService.formatMessage(message),
                );
              }
            }
          }
        }
      };

      runReminder()
        .then(() =>
          this.logger.log('Invoice Debt Reminder executed successfully.'),
        )
        .catch((err) => {
          this.logger.error('Reminder failed to execute.');
          this.logger.debug(err);
        });
    }
  }

  async setInvoicePreference(params: {
    invoiceId: string;
    data: SchoolInvoicePreferenceDto;
  }, schoolId: string) {
    // validate 
    let preference = await this.schoolInvoicePreferenceModel.findOne({
      where: {
        invoiceId: params.invoiceId,
        schoolId,
      },
    });
    if (preference) {
      preference.invoiceCharge = params.data.invoiceCharge ?? preference.invoiceCharge;
      preference.paymentReminder = params.data.paymentReminder ?? preference.paymentReminder;
      preference.notification = params.data.notification ?? preference.notification;
      await preference.save();
    } else {
      const k12Invoice = await this.k12InvoiceModel.findOne({
        where: {
          schoolId,
          invoiceId: params.invoiceId,
        },
      });
      if (!k12Invoice) throw new AppInputException('Invoice does not exists.');
      preference = await this.schoolInvoicePreferenceModel.create({
        invoiceId: params.invoiceId,
        schoolId,
        ...params.data,
      });
    }
    return preference;
  }

  async getInvoicePreference(invoiceId: string, schoolId: string) {
    const preference = await this.schoolInvoicePreferenceModel.findOne({
      where: {
        invoiceId,
        schoolId,
      },
    });
    if (preference) return preference;
  }

  async invoiceActions(invoiceId: string, actions: SchoolInvoiceActionsDto) {

    const invoiceLink = await this.invoiceService.findInvoiceLinkById(invoiceId);

    if (actions.sendViaEmail || actions.sendViaWhatsapp) {
      const k12Invoice = await this.k12InvoiceModel.findOne({
        where: {
          invoiceId,
        },
      });
      if (!k12Invoice) throw new AppInputException('Invoice not found for any k12 school');
      const studentFamily = await this.studentFamilyRepo.findOne({
        where: {
          studentId: k12Invoice.studentId,
        },
      });
      if (!studentFamily) throw new AppInputException('Student not part of a family.');
      const familyMembers = await this.familyService.getFamilyParents(studentFamily.familyId);
      const parents = await Promise.all(familyMembers.map(async (member) => {
        const user = await this.userRepo.findByPk(member.userId);
        return user;
      }));
      if (parents.length == 0) throw new AppInputException('No parent to send notification to.');
      const school = await this.schoolRepo.findByPk(studentFamily.schoolId);
      const student = await this.studentsRepo.findByPk(studentFamily.studentId);

      if (actions.sendViaWhatsapp) {
        const message = [
          'Invoice Share Action',
          '',
          'Dear parent,',
          `Here's an invoice sent from *${school?.schoolName}* for your child *${student?.firstName} ${student?.surname}*`,
          `Link: ${invoiceLink}`,
          'Best regards, Idbanc Team 💚',
        ];
        parents.forEach((parent) => {
          if (parent?.phoneNumber) {
            this.chatService.sendWhatsAppMessage(parent?.phoneNumber, this.chatService.formatMessage(message))
            .then(() => {
              console.log('Whatsapp message sent to parent.');
            });
          }
        });
      } else {
        parents.forEach((parent: any) => {
          if (parent.emailAddress) {
            this.emailService
              .sendTemplatedMail({
                to: [parent.emailAddress],
                subject: 'Invoice Share Action',
                templateName: 'schoolable_invoice_share',
                templateParams: {
                  invoiceLink,
                  schoolName: school?.schoolName,
                  childName: `${student?.surname} ${student?.firstName}`,
                },
              })
              .then(() => {
                console.log('Message sent to parent.');
              });
          }
        })
      }

      return {link: invoiceLink, message: 'Invoice shared successfully'};
    } else {
      if (actions.getInvoiceUrl) return {link: invoiceLink};
    }
  }

  async getSchoolInvoices(params: {
    queryInput: HttpFullQuery;
    mode?: string;
    sessionId?: string;
    termId?: string;
    populate?: string;
  }, schoolId: string) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists.');
    const k12Condition: any = {schoolId};
    if (params.sessionId) k12Condition.sessionId = params.sessionId;
    if (params.termId) k12Condition.termId = params.termId;
    const k12Invoices = await this.k12InvoiceModel.findAll({
      where: k12Condition,
    });

    const condition: any = {};
    const invoiceIds: string[] = [];

    if (params.mode) {
      switch(params.mode.toUpperCase()) {
        case 'DRAFT':
          condition.status = 'draft';
        break;
        case 'ISSUED':
          condition.isIssued = true;
        break;
      }
    }

    if (k12Invoices.length > 0) {
      k12Invoices.map((row) => {
        invoiceIds.push(row.invoiceId);
      });
    } else {
      return {list: [], vector: 0, number: 0};
    }

    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      $and: [
        {
          id: {
            $in: invoiceIds,
          },
          ...condition,
        },
      ],
    });

    params.queryInput = mergedInput;
    let fetchResult: any;

    if (params.queryInput.filterWithJoin) {
      const filter: Record<string, any> = {
        filter: params.queryInput.filterWithJoin.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      fetchResult = await this.invoiceRepo
        .query(filter)
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      const filter: Record<string, any> = {
        filter: params.queryInput.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      fetchResult = await this.invoiceRepo.query(filter).execute();
    }

    return fetchResult;
  }

  async markInvoiceAsPaid(invoiceId: string, schoolId: string) {
    const k12Invoice = await this.k12InvoiceModel.findOne({
      where: {
        schoolId,
        invoiceId,
      },
    });
    if (!k12Invoice) throw new AppInputException('Invalid K-12 invoice');
    if (k12Invoice.invoicePaid === false) {
      k12Invoice.invoicePaid = true;
      k12Invoice.invoiceStatus = K12InvoiceStatus.PAID;
      const invoice = await this.invoiceService.findInvoiceById(invoiceId);
      if (!invoice.isIssued) throw new AppInputException('Cannot mark this invoice as paid. Must be issued to a customer.');
      const invoiceData = await this.invoiceService.getPrettyInvoiceData(invoice);
      const manualPayment = await this.k12InvoicePaymentRepo.create({
        invoiceId,
        schoolId,
        schoolInvoiceId: k12Invoice.id,
        studentId: k12Invoice.studentId,
        amountPaid: invoiceData.total,
        txRef: 'MANUAL',
      });
      await this.invoiceService.updateInvoice(invoiceId, {
        status: InvoiceStatus.PAID,
        organizationId: invoice.organizationId,
      });
      return manualPayment;
    } else {
      throw new AppInputException('Invoice already marked as paid.');
    }
  }

  async manuallyChargeK12Invoice(params: ManuallyChargeSchoolInvoiceDto, schoolId: string) {
    const k12Invoice = await this.k12InvoiceModel.findOne({
      where: {
        invoiceId: params.invoiceId,
        schoolId,
      },
    });
    if (!k12Invoice) throw new AppInputException('Invoice does not exists.');
    if (k12Invoice.invoicePaid) throw new AppInputException('Invoice paid already.');
    const student = await this.studentsRepo.findByPk(k12Invoice.studentId);
    if (!student) throw new AppInputException('Student does not exists');
    // get invoice info
    const invoice = await this.invoiceService.findInvoiceById(k12Invoice.invoiceId);
    const invoiceData = await this.invoiceService.getPrettyInvoiceData(invoice);
    const invoiceTotal = invoiceData.total;
    let totalPaid = 0;
    // get what has been paid
    const invoicePayments = await this.k12InvoicePaymentRepo.findAll({
      where: {
        invoiceId: params.invoiceId,
        schoolId,
      },
    });
    if (invoicePayments) {
      invoicePayments.map((payment: any) => {
        totalPaid += Number(payment.amountPaid);
      });
    }
    if (totalPaid < invoiceTotal) {
      const balance = invoiceTotal - totalPaid;
      let paying = params.amount ? Number(params.amount) : balance;
      if (paying < balance) {
        k12Invoice.invoiceStatus = K12InvoiceStatus.PARTIAL;
      } else {
        k12Invoice.invoiceStatus = K12InvoiceStatus.PAID;
        k12Invoice.invoicePaid = true;
        paying = balance;
      }
      // get family wallet
      const studentFamily = await this.studentFamilyRepo.findOne({
        where: {
          studentId: k12Invoice.studentId,
          schoolId,
        },
      });
      if (!studentFamily) throw new AppInputException('Student does not belong to a family');
      const schoolFamily = await this.schoolFamilyRepo.findOne({
        where: {
          familyId: studentFamily.familyId,
          schoolId,
        },
      });
      if (!schoolFamily) throw new AppInputException('Family does not exists for this school');
      const familyWallet = await this.walletService.getUserAccountByWalletId(schoolFamily.walletId);
      if (Number(familyWallet.balance) < paying) {
        if (params.chargeFromWallet) {
          paying = Number(familyWallet.balance);
          if (paying < 50) throw new AppInputException('Insufficient wallet debit balance');
        } else {
          throw new AppInputException('Insufficient balance in the family wallet.');
        }
      }
      const school = await this.schoolRepo.findByPk(schoolId);
      if (!school) throw new AppInputException('School does not exists.');
      const schoolWallet = await this.walletService.getUserAccountByWalletId(school.walletId);
      // initiate wallet to wallet transfer
      const transfer = await this.walletService.walletToWalletTransfer({
        toAccountNumber: schoolWallet.accountNumber,
        fromAccountNumber: familyWallet.accountNumber,
        amount: paying,
        memo: 'K12 Invoice payment',
        ownerId: student.userId,
        organizationId: school.orgId,
      });
      if (transfer.successful) {
        await this.k12InvoicePaymentRepo.create({
          invoiceId: params.invoiceId,
          schoolId,
          schoolInvoiceId: k12Invoice.id,
          studentId: k12Invoice.studentId,
          amountPaid: paying,
          txRef: transfer.txRef,
          txId: transfer.txId,
        });
      }
      if (k12Invoice.invoicePaid) {
        await this.invoiceService.updateInvoice(params.invoiceId, {
          status: InvoiceStatus.PAID,
          organizationId: invoice.organizationId,
        });
      }
      await k12Invoice.save();
      return {
        ...transfer, 
        familyId: studentFamily.familyId, 
        paid: paying, 
        student,
        balance: (balance - paying),
      };
    } 

    return {successful: true}
  }

  async invoiceJobToCheckingOutstanding() {
    const k12Invoices = await this.k12InvoiceModel.findAll({
      where: {
        invoicePaid: false,
      },
    });
    if (k12Invoices.length > 0) {
      for (const k12Invoice of k12Invoices) {
        this.manuallyChargeK12Invoice({
          invoiceId: k12Invoice.invoiceId,
          chargeFromWallet: true,
        }, k12Invoice.schoolId).then(async (res: any) => {
          this.logger.log('Invoice paid successfully');
          if (res.successful) {
            // send message to parents.
            if (res.familyId) {
              const parents = await this.familyService.getFamilyParents(res.familyId);
              const amount = Number(res.paid);

              for (const record of parents) {
                if (record.userId) {
                  const user = await this.userService.findById(record.userId);
                  if (!user) continue;
                  this.sendInvoiceMessageToParent({
                    parentUser: user,
                    amount,
                    student: res.student,
                    school: res.school,
                    balance: res.balance,
                  }).catch((err)=>{
                    this.logger.error(err);
                  });
                }
              }
            }
          }
        }).catch((err) => {
          this.logger.error(err);
        })
      }
    }
  }

  async getSchoolInvoicePayments(params: {
    invoiceId?: string;
    queryInput: HttpFullQuery;
  }, schoolId: string) {
    const condition: any = { schoolId};
    if (params.invoiceId) {
      const k12Invoice = await this.k12InvoiceModel.findOne({
        where: {
          schoolId,
          invoiceId: params.invoiceId,
        },
      });
      if (!k12Invoice) throw new AppInputException('Invalid K-12 invoice');
      condition.invoiceId = params.invoiceId;
    }

    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      $and: [
        {
          ...condition,
        },
      ],
    });

    params.queryInput = mergedInput;

    if (params.queryInput.filterWithJoin) {
      const filter: Record<string, any> = {
        filter: params.queryInput.filterWithJoin.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.k12InvoicePaymentRepo
        .query(filter)
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      const filter: Record<string, any> = {
        filter: params.queryInput.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.k12InvoicePaymentRepo.query(filter).execute();
    }
  }

  private async autoLinkInvoiceItem(invoiceId: string, schoolId: string) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) return;
    const invoice = await this.invoiceRepo.findByPk(invoiceId);
    if (!invoice) return;
    const itemExists = await this.schoolInvoiceItemModel.findOne({
      where: {
        invoiceId,
      },
    });
    if (!itemExists) {
      const invoiceItems = await this.invoiceItemRepo.findAll({
        where: {
          invoiceId,
        },
      });
      if (invoiceItems.length > 0) {
        const payload: any = [];

        invoiceItems.forEach((item: InvoiceItemsModel) => {
          payload.push({
            invoiceId,
            schoolId,
            invoiceItemId: item.id,
            productId: item.productId,
            itemSnapshot: item,
          });
        });

        await this.schoolInvoiceItemModel.bulkCreate(payload);
      }
    }
  }

  private async updateK12InvoiceByApproval(params: {
    requestId: string;
    staffId: string;
  }) {
    const editRequest = await this.invoiceEditRequestModel.findByPk(
      params.requestId,
    );
    if (!editRequest)
      throw new AppInputException('Invalid invoice edit request ID');
    const k12Invoice = await this.k12InvoiceModel.findOne({
      where: {
        invoiceId: editRequest.invoiceId,
      },
    });
    if (!k12Invoice)
      throw new AppInputException('Invoice does not exists for K12.');
    const staff = await this.schoolStaffRepo.findOne({
      where: {
        schoolId: k12Invoice.schoolId,
        id: params.staffId,
      },
    });
    if (!staff) throw new AppInputException('Staff does not exists by that ID');
    const updateParams: UpdateSchoolabkePayK12InvoiceDto | any =
      editRequest.payload;
    editRequest.approvedBy = staff.userId;
    editRequest.approved = true;
    editRequest.dateApproved = new Date().getTime().toString();

    k12Invoice.sessionId = updateParams.sessionId ?? k12Invoice.sessionId;
    k12Invoice.termId = updateParams.termId ?? k12Invoice.termId;
    k12Invoice.classroomId = updateParams.classroomId ?? k12Invoice.classroomId;

    const session = await this.sessionRepo.findByPk(k12Invoice.sessionId);
    if (!session)
      throw new AppInputException('School session does not exists.');

    const term = await this.schoolTermRepo.findByPk(k12Invoice.termId);
    if (!term) throw new AppInputException('School term does not exists.');

    k12Invoice.sessionAndTermInfo = { session, term };

    this.invoiceService
      .updateInvoice(k12Invoice.invoiceId, updateParams)
      .then(() => this.logger.log('Invoice updated successfully'))
      .catch((error) => {
        this.logger.error(`Invoice update error`);
        this.logger.debug(error);
      });

    await k12Invoice.save();
  }

  private async validateSchoolAndStaff(params: {
    schoolId: string;
    staffId: string;
  }): Promise<{ school: any; staff: any }> {
    const school = await this.schoolRepo.findByPk(params.schoolId);
    if (!school) throw new AppInputException('This school does not exists.');
    const staff = await this.schoolStaffRepo.findOne({
      where: {
        schoolId: params.schoolId,
        id: params.staffId,
      },
    });
    if (!staff) throw new AppInputException('School staff does not exists.');
    return { school, staff };
  }

  private async sendInvoiceMessageToParent(params: {
    parentUser: any; 
    amount: number;
    student: any;
    school: any;
    balance: number;
  }) {
    const date = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const formattedTime = formatter.format(date);

    if (params.parentUser?.phoneNumber) {
      const message = [
        '💰 Schoolable Invoice Payment Alert',
        '',
        'Hello parent,',
        ' ',
        `Payment for your child *${params.student.surname} ${params.student.firstName}* has been received successfully for ${params.school?.name ?? ''}.`,
        `Amount: ₦${new Intl.NumberFormat().format(
          Number(params.amount),
        )}`,
        `Balance: ₦${new Intl.NumberFormat().format(
          Number(params.balance),
        )}`,
        `Date: ${date.toDateString()}. ${formattedTime}`,
        '',
        'Best regards, Schoolable Team 💚',
      ];
      const messageString = this.chatService.formatMessage(message);
      this.chatService
        .sendWhatsAppMessage(
          params.parentUser?.phoneNumber ?? '',
          messageString,
        ).then(() => {})
        .catch((err) => {
          this.logger.error(err);
        });
    } else {
      this.logger.error(
        'Could not send whatsapp message to little child parent. Issue with phone number',
      );
    }
  };
  // ... end
}
