/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable, Logger, forwardRef } from '@nestjs/common';
import {
  ActivateEmployeeDto,
  ChangeEmployeeStatusDto,
  EmployeeAppVirtualPaymentRequestDto,
  RegisterEmployeeDto,
  RegisterEmployerDto,
  RegisterPayrollAppDto,
  UpdateEmployeeDto,
  UpdateEmployerDto,
  UpdatePayrollAppDto,
} from './dto/employee-app.dto';
import { extname } from 'path';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import {
  APP_REPOSITORIES,
  EMPLOYEE_APP_BUCKET_NAME,
  EMPLOYEE_APP_STORAGE_PATH,
} from 'src/core/constants';
import { EmployeeAppRepository } from 'src/core/database/repositories/employee/employee-app.repo';
import { Op } from 'sequelize';
import { AppInputException } from 'src/core/exceptions';
import generateApiKey from 'generate-api-key';
import { EmployeeAppEmployerRepository } from 'src/core/database/repositories/employee/employee-app-employer.repo';
import { EmployeeAppEmployeeRepository } from 'src/core/database/repositories/employee/employee-app-employee.repo';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { SmsService } from 'src/domain/notification/sms/sms.service';
import { UserService } from 'src/domain/user/user.service';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { OtpService } from 'src/domain/notification/otp/otp.service';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import { CardStatus } from 'src/core/types/enums/cards.enums';
import { NfcCardsRepository } from 'src/core/database/repositories/nfc-cards.repo';
import { OnEvent } from '@nestjs/event-emitter';
// import axios from 'axios';
import { WalletTransactionRepository } from 'src/core/database/repositories/wallet-transaction.repo';
import { EmployeeAppWebhookLogRepository } from 'src/core/database/repositories/employee/employee-app-webhook-log.repo';
import { APP_LABELS } from 'src/core/types/apps';
import { SvixIntegrationEventBusService } from 'src/domain/notification/event/svix/svix-integration-event-bus.service';
import { PayrollTransactionEvent } from 'src/core/events/employee-app/PayrollTransaction.event';
import * as crypto from 'crypto';
import { SterlingService } from 'src/domain/wallet/wallet-providers/sterling/sterling.service';
import { VirtualAccountProfileRepository } from 'src/core/database/repositories/virtual-account-profile.repo';
import { OrganizationService } from 'src/domain/organization/organization.service';

@Injectable()
export class EmployeeAppService {
  private logger = new Logger('EmployeeAppService');
  constructor(
    @Inject(forwardRef(() => WalletService))
    private readonly walletService: WalletService,
    private readonly smsService: SmsService,
    private readonly supabaseFileUploadService: SupabaseFileUploadService,
    private readonly userService: UserService,
    private readonly otpService: OtpService,
    @Inject(APP_REPOSITORIES.EMPLOYEE_APP)
    private readonly employeeAppRepo: EmployeeAppRepository,
    @Inject(APP_REPOSITORIES.EMPLOYEE_APP_EMPLOYERS)
    private readonly employerRepo: EmployeeAppEmployerRepository,
    @Inject(APP_REPOSITORIES.EMPLOYEE_APP_EMPLOYEES)
    private readonly employeeRepo: EmployeeAppEmployeeRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(APP_REPOSITORIES.NFC_CARD)
    private readonly nfcCardRepository: NfcCardsRepository,
    @Inject(APP_REPOSITORIES.WALLET_TRANSACTION)
    private readonly walletTransactionRepo: WalletTransactionRepository,
    @Inject(APP_REPOSITORIES.EMPLOYEE_APP_WEBHOOK_LOGS)
    private readonly employeeAppWebhookRepo: EmployeeAppWebhookLogRepository,
    @Inject(APP_REPOSITORIES.VIRTUAL_ACCOUNT_PROFILE)
    private readonly virtualAccountProfileRepo: VirtualAccountProfileRepository,
    private readonly svixIntegrationEventService: SvixIntegrationEventBusService,
    private readonly sterlingService: SterlingService,
    private readonly organizationService: OrganizationService,
  ) {}

  async registerExternalApp(
    params: RegisterPayrollAppDto,
    logo: Express.Multer.File,
  ) {
    const findApp = await this.employeeAppRepo.findOne({
      where: {
        [Op.or]: {
          organizationEmail: params.email,
          appName: params.appName,
          phoneNumber: params.phone,
        },
        [Op.and]: {
          isDeleted: false,
        },
      },
    });

    if (findApp)
      throw new AppInputException(
        'An employee app with a simlar name, phone number or email exists.',
      );

    const { url } = await this.uploadFileToSupabase(logo);

    const secretKey = generateApiKey({
      method: 'base62',
      dashes: false,
      name: `${params.appName} secret key`,
    });

    const apiKey = generateApiKey({
      method: 'uuidv4',
      dashes: false,
      name: `${params.appName} api key`,
    });

    let owner = await this.userService.findByEmailOrPhoneNumber({
      emailAddress: params.email,
      phoneNumber: params.phone,
    });

    if (!owner) {
      owner = await this.userService.createUser({
        firstName: params.appName ?? '',
        lastName: 'App',
        emailAddress: params.email,
        phoneNumber: params.phone,
      });
    }

    if (!owner) throw new AppInputException('Could not create a payroll owner');

    // create organization
    const organization = await this.organizationService.createOrganization({
      name: params.appName,
      size: params.companySize,
      website: params.website
    }, owner.id);

    const appCreated = await this.employeeAppRepo.create({
      appName: params.appName,
      logo: url,
      apiKey,
      secretKey,
      webHookUrl: params.webHookUrl ?? '',
      webHookSecretKey: params.webHookSecretKey ?? '',
      description: params.description,
      organizationEmail: params.email,
      phoneNumber: params.phone,
      address: params.address,
      ownerId: owner.id,
      organizationId: organization.id,
    });

    if (params.webHookUrl) {
      await this.svixIntegrationEventService.createWebhook({
        appId: appCreated.id,
        organizationId: apiKey.toString(),
        callbackUrl: params.webHookUrl,
        webhookName: params.appName,
        secretKey: params.webHookSecretKey,
      });
    }

    return appCreated;
  }

  async updateExternalApp(
    appId: string,
    params: UpdatePayrollAppDto,
    logo?: Express.Multer.File,
  ) {
    const app = await this.employeeAppRepo.findOne({
      where: {
        id: appId,
      },
    });
    if (!app) throw new AppInputException('App does not exists.');
    if (logo) {
      const { url } = await this.uploadFileToSupabase(logo);
      app.logo = url;
    }
    if (params.email && params.email != app.organizationEmail) {
      const checkAppEmail = await this.employeeAppRepo.findOne({
        where: {
          organizationEmail: params.email,
          isDeleted: false,
        },
      });
      if (checkAppEmail)
        throw new AppInputException(
          'An App with similar email address already exists.',
        );
    }

    if (params.phone && params.phone != app.phoneNumber) {
      const checkAppPhone = await this.employeeAppRepo.findOne({
        where: {
          phoneNumber: params.phone,
          isDeleted: false,
        },
      });
      if (checkAppPhone)
        throw new AppInputException(
          'An App with similar phone number already exists.',
        );
    }

    if (params.appName && params.appName != app.appName) {
      const checkAppName = await this.employeeAppRepo.findOne({
        where: {
          appName: params.appName,
          isDeleted: false,
        },
      });
      if (checkAppName)
        throw new AppInputException('An App with similar name already exists.');
    }

    if (params.webHookUrl && params.webHookUrl != app.webHookUrl) {
      const hash = crypto
        .createHmac('sha256', app.webHookSecretKey)
        .update(`${app.apiKey.toString()}${params.webHookUrl}`)
        .digest('hex');
      await this.svixIntegrationEventService.updateWebhookUrl({
        appId: app.id,
        organizationId: app.apiKey,
        callbackUrl: params.webHookUrl,
        hash,
      });
    }

    app.appName = params.appName ?? app.appName;
    app.webHookUrl = params.webHookUrl ?? app.webHookUrl;
    app.description = params.description ?? app.description;
    app.organizationEmail = params.email ?? app.organizationEmail;
    app.phoneNumber = params.phone ?? app.phoneNumber;
    app.address = params.address ?? app.address;
    await app.save();

    return app;
  }

  async registerEmployer(
    params: RegisterEmployerDto,
    payrollApiKey: string,
  ) {
    const appId = await this.getAppId(payrollApiKey);

    const findEmployer = await this.employerRepo.findOne({
      where: {
        [Op.or]: {
          email: params.email,
          phone: params.phone,
        },
        [Op.and]: {
          appId,
          isDeleted: false,
        },
      },
    });

    if (findEmployer)
      throw new AppInputException(
        'Employer exists for this Payroll Employee App',
      );

    // const { url } = utilityBill
    //   ? await this.uploadFileToSupabase(utilityBill)
    //   : { url: '' };
    const url = '';

    const [firstName, lastName] = params.fullName.split(' ');

    let user = await this.userService.findByEmailOrPhoneNumber({
      emailAddress: params.email,
      phoneNumber: params.phone,
    });

    if (!user) {
      user = await this.userService.createUser({
        firstName: firstName ?? '',
        lastName: lastName ?? '',
        emailAddress: params.email,
        phoneNumber: params.phone,
        password: Date.now().toString(),
      });
    }

    if (!user)
      throw new AppInputException(
        'Could not create a user account for this employer',
      );

    const createWallet = await this.walletService.createWallet(
      {
        ownerId: user.id,
        accountName: `Wagestack - Employer - ${params.fullName}`,
        currency: 'NGN',
        organizationId: '',
        appId: APP_LABELS.EMPLOYEE_APP,
        // walletConfig: {
        //   generateExtraLedgerAccounts: true,
        // },
      },
      true,
    );

    const employerCreated = await this.employerRepo.create({
      appId,
      fullName: params.fullName,
      utilityBill: url,
      address: params.address,
      state: params.state,
      email: params.email,
      phone: params.phone,
      walletId: createWallet.walletId,
      userId: user.id,
      walletInformation: {
        accountNumber: createWallet.accountNumber,
        nubanAccountNumber: '',
        ledgerAccountNumber: createWallet.ledgerAccountNumber,
      },
    });

    return employerCreated;
  }

  async updateEmployer(
    employerId: string,
    params: UpdateEmployerDto,
    payrollApiKey: string,
    utilityBill?: Express.Multer.File,
  ) {
    const employer = await this.getEmployer(employerId, payrollApiKey);

    if (utilityBill) {
      const { url } = await this.uploadFileToSupabase(utilityBill);
      employer.utilityBill = url;
    }

    try {
      await this.employerRepo.update(
        {
          fullName: params.fullName ?? employer.fullName,
          address: params.address ?? employer.address,
          utilityBill: employer.utilityBill,
          state: params.state ?? employer.state,
        },
        {
          where: {
            id: employer.id,
          },
        },
      );
    } catch (e) {
      this.logger.debug(e);
      throw new AppInputException('Could not update employer.');
    }

    return await this.getEmployerById(employer.id);
  }

  async getEmployer(employerId: string, payrollApiKey: string) {
    const appId = await this.getAppId(payrollApiKey);

    const employer = await this.employerRepo.findOne({
      where: {
        id: employerId,
        isDeleted: false,
        appId,
      },
    });

    if (!employer) throw new AppInputException('Employer does not exists.');

    return employer;
  }

  async getEmployerById(employerId: string) {
    const employer = await this.employerRepo.findOne({
      where: {
        id: employerId,
        isDeleted: false,
      },
    });
    if (!employer) throw new AppInputException('Employer does not exists.');
    return employer;
  }

  async getEmployers(payrollApiKey: string, queryInput: HttpFullQuery) {
    const appId = await this.getAppId(payrollApiKey);

    if (queryInput.filterWithJoin) {
      return await this.employerRepo
        .query({
          filter: {
            appId,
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
      return await this.employerRepo
        .query({
          filter: { appId, isDeleted: false, ...queryInput.filter },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .execute();
    }
  }

  async registerEmployee(params: RegisterEmployeeDto) {
    const employer = await this.getEmployerById(params.employerId);
    const cardScheme = 'employee_card';

    const employee = await this.employeeRepo.findOne({
      where: {
        employerId: employer.id,
        email: params.email,
      },
    });

    if (employee) throw new AppInputException('Employee exists.');

    const employeeApp = await this.employeeAppRepo.findByPk(employer.appId);
    if (!employeeApp)
      throw new AppInputException('Employee app does not exists.');

    if (params.nfcPan && params.nfcSerialNumber) {
      // check
      const cardExists = await this.nfcCardRepository.findOne({
        where: {
          pan: params.nfcPan,
          serialNumber: params.nfcSerialNumber,
          scheme: cardScheme,
        },
      });

      if (cardExists)
        throw new AppInputException(
          'NFC Card already registered to another user.',
        );
    }

    const employeCreated = await this.employeeRepo.create({
      appId: employer.appId,
      employerId: employer.id,
      email: params.email,
      firstName: params.firstName,
      middleName: params.middleName ?? '',
      lastName: params.lastName,
      phoneNumber: params.phoneNumber,
      bvn: '',
      grossSalary: params.grossSalary,
      employeeRole: params.employeeRole,
      employmentStatus: params.employeeStatus,
      bankName: params.bankName,
      bankCode: params.bankCode ?? '',
      accountNumber: params.accountNumber,
      accountName: params.accountName,
    });

    let user: any = await this.userRepository.findOne({
      where: {
        emailAddress: params.email,
      },
    });

    if (!user) {
      user = await this.userService.createUser({
        firstName: params.firstName,
        lastName: params.lastName,
        password: Date.now().toString(),
        emailAddress: params.email,
      });
    }

    const { accountNumber, ledgerAccountNumber, walletId } =
      await this.walletService.createWallet(
        {
          ownerId: user.id,
          accountName: `Wagestack - ${params.firstName} ${params.lastName}`,
          currency: 'NGN',
          organizationId: '',
        },
        true,
      );

    const updateData: any = {
      userId: user.id,
      walletId,
      walletInformation: {
        accountNumber,
        ledgerAccountNumber,
      },
    };

    if (params.nfcPan && params.nfcSerialNumber) {
      const card = await this.nfcCardRepository.create({
        pan: params.nfcPan,
        serialNumber: params.nfcSerialNumber,
        status: CardStatus.ACTIVE,
        issuer: employeeApp.appName,
        scheme: cardScheme,
        walletId,
        userId: user.id,
      });
      updateData.cardId = card.id;
      updateData.cardSnapshot = {
        pan: params.nfcPan,
        serialNumber: params.nfcSerialNumber,
        issuer: employeeApp.appName,
        scheme: cardScheme,
      };
    }

    await this.employeeRepo.update(updateData, {
      where: {
        id: employeCreated.id,
      },
    });

    await this.walletRepo.update(
      {
        appId: employer.appId,
      },
      {
        where: {
          id: walletId,
        },
      },
    );

    return await this.getEmployeeById(employeCreated.id);
  }

  async updateEmployee(
    employeeId: string,
    params: UpdateEmployeeDto,
  ) {
    const employee = await this.getEmployeeById(employeeId);
    const employer = await this.getEmployerById(employee.employerId);

    const employeeApp = await this.employeeAppRepo.findByPk(employer.appId);
    if (!employeeApp)
      throw new AppInputException('Employee app does not exists.');

    let canCreateNfcCard = true;

    if (params.nfcPan && params.nfcSerialNumber) {
      const cardExists = await this.nfcCardRepository.findOne({
        where: {
          pan: params.nfcPan,
          serialNumber: params.nfcSerialNumber,
          scheme: 'employee_card',
        },
      });

      if (cardExists) {
        if (cardExists.userId == employee.userId) {
          canCreateNfcCard = false;
        } else {
          throw new AppInputException(
            'NFC Card already registered to another user.',
          );
        }
      }
    }

    try {
      await this.employeeRepo.update(
        {
          firstName: params.firstName ?? employee.firstName,
          middleName: params.middleName ?? employee.middleName,
          lastName: params.lastName ?? employee.lastName,
          phoneNumber: params.phoneNumber ?? employee.phoneNumber,
          // bvn: params.bvn ?? employee.bvn,
          grossSalary: params.grossSalary ?? employee.grossSalary,
          employeeRole: params.employeeRole ?? employee.employeeRole,
          employmentStatus: params.employeeStatus ?? employee.employmentStatus,
          bankName: params.bankName ?? employee.bankName,
          bankCode: params.bankCode ?? employee.bankCode,
          accountNumber: params.accountNumber ?? employee.accountNumber,
          accountName: params.accountName ?? employee.accountName,
        },
        {
          where: {
            id: employee.id,
          },
        },
      );
    } catch (e) {
      this.logger.debug(e);
      throw new AppInputException('Could not update employee.');
    }

    if (params.nfcPan && params.nfcSerialNumber && canCreateNfcCard) {
      const card = await this.nfcCardRepository.create({
        pan: params.nfcPan,
        serialNumber: params.nfcSerialNumber,
        status: CardStatus.ACTIVE,
        issuer: employeeApp.appName,
        scheme: 'employee_card',
        walletId: employee.walletId,
        userId: employee.userId,
      });
      await this.employeeRepo.update(
        {
          cardId: card.id,
          cardSnapshot: {
            pan: params.nfcPan,
            serialNumber: params.nfcSerialNumber,
            issuer: employeeApp.appName,
            scheme: 'employee_card',
          },
        },
        {
          where: {
            id: employee.id,
          },
        },
      );
    }

    return await this.getEmployeeById(employee.id);
  }

  async requestActivation(employeeId: string) {
    const employee = await this.getEmployeeById(employeeId);
    if (employee.activated)
      throw new AppInputException('Employee activated already.');

    const { id, otp } = await this.otpService.sendPhoneOtp({
      phoneNumber: employee.phoneNumber,
    });

    return { id, otp };
  }

  async activateEmployee(params: ActivateEmployeeDto) {
    const employee = await this.getEmployeeById(params.employeeId);

    const verify = await this.otpService.verifyOtp({
      id: params.otpId,
      otpCode: params.otpCode,
    });

    if (!verify.verified) throw new AppInputException('Invalid OTP Code.');

    employee.activated = true;
    employee.activationStatus = 'active';

    await this.employeeRepo.update(
      {
        activated: employee.activated,
        activationStatus: employee.activationStatus,
      },
      {
        where: {
          id: employee.id,
        },
      },
    );

    return employee;
  }

  async getEmployees(payrollApiKey: string, queryInput: HttpFullQuery) {
    const appId = await this.getAppId(payrollApiKey);

    if (queryInput.filterWithJoin) {
      return await this.employeeRepo
        .query({
          filter: {
            appId,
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
      return await this.employeeRepo
        .query({
          filter: { appId, isDeleted: false, ...queryInput.filter },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .execute();
    }
  }

  async updateEmployeeStatus(
    params: ChangeEmployeeStatusDto,
    payrollApiKey: string,
  ) {
    const appId = await this.getAppId(payrollApiKey);

    const employee = await this.employeeRepo.findOne({
      where: {
        appId,
        id: params.employeeId,
        isDeleted: false,
      },
    });

    if (!employee)
      throw new AppInputException(
        'Employee does not exist for this payroll app',
      );

    employee.employmentStatus = params.status;

    await this.employeeRepo.update(
      {
        employmentStatus: employee.employmentStatus,
      },
      {
        where: {
          id: employee.id,
        },
      },
    );

    return employee;
  }

  async getEmployeeById(employeeId: string) {
    const employee = await this.employeeRepo.findOne({
      where: {
        id: employeeId,
        isDeleted: false,
      },
    });

    if (!employee) throw new AppInputException('Employee does not exists.');

    return employee;
  }

  async generatePaymentRequest(params: EmployeeAppVirtualPaymentRequestDto) {
    const employer = await this.getEmployerById(params.employerId);
    const payrollApp = await this.employeeAppRepo.findOne({
      where: {
        id: employer.appId,
        status: 'active',
        isDeleted: false,
      },
    });
    if (!payrollApp) throw new AppInputException('Payroll app does not exists');
    const profile = await this.virtualAccountProfileRepo.findOne({
      where: {
        name: 'PAYROLL-APP',
      },
    });
    if (!profile) throw new AppInputException('Wagestack virtual profile does not exists.');
    const paymentRequest = await this.sterlingService.generatePaymentRequest({
      virtualAccountProfileId: profile.id,
      appId: APP_LABELS.EMPLOYEE_APP,
      amount: Number(params.amount),
      imediateSettlementAccountNumber: employer.walletInformation.accountNumber,
      type: 'dynamic',
    });
    return paymentRequest;
  }

  async reQueryPaymentBySessionRef(sessionRef: string) {
    const response = await this.sterlingService.requerySession({sessionId: sessionRef});
    if (!response) throw new AppInputException('Dynamic account has not been used.');
    return {metaData: response};
  }

  @OnEvent('employee.wallet.transaction')
  async webHook(params: {
    type?: 'debit' | 'credit';
    txRef?: string;
    organizationId?: string;
    userId?: string;
    walletId?: string;
    amount?: any;
    fromAccount?: any;
    reference?: any;
  }): Promise<void> {
    let appId: any = '';
    const employee = await this.employeeRepo.findOne({
      where: {
        walletId: params.walletId,
      },
    });
    if (employee) {
      appId = employee.appId;
    }
    if (appId == '') {
      const employer = await this.employerRepo.findOne({
        where: {
          walletId: params.walletId,
        },
      });
      if (employer) {
        appId = employer.appId;
      }
    }
    if (appId != '') {
      const logWebhook = await this.employeeAppWebhookRepo.create({
        appId,
        walletId: params.walletId,
        userId: params.userId,
        data: params,
      });
      const employeeApp = await this.employeeAppRepo.findByPk(appId);

      if (employeeApp) {
        const tx = await this.walletTransactionRepo.findOne({
          where: {
            [Op.or]: {
              externalRef: params.txRef,
              clientRef: params.txRef,
            },
          },
        });
        const payload: any = Object.assign(params, {
          appId,
          status: 'successful',
          sessionId: '',
          reference:
            tx?.clientRef ?? (params.reference ? params.reference : ''),
        });
        if (tx) {
          payload.status = tx.status;
          payload.sessionId = tx.sessionId;
        }
        logWebhook.webhookUrl = employeeApp?.webHookUrl ?? '';
        logWebhook.data = payload;

        await this.svixIntegrationEventService.publishByApp({
          event: new PayrollTransactionEvent(payload),
          appId,
          organizationId: employeeApp.apiKey,
        });

        logWebhook.webhookSent = true;
        await logWebhook.save();
      }
    }
  }

  private async uploadFileToSupabase(file: Express.Multer.File) {
    const clientInstance = this.supabaseFileUploadService.getClientInstance();

    const getBucket = await clientInstance.storage.getBucket(
      EMPLOYEE_APP_BUCKET_NAME,
    );
    if (getBucket.data == null) {
      await clientInstance.storage.createBucket(EMPLOYEE_APP_BUCKET_NAME, {
        public: true,
      });
    }
    const fileExtension = extname(file.originalname);
    const response = await this.supabaseFileUploadService.uploadFile({
      bucketName: EMPLOYEE_APP_BUCKET_NAME,
      contentType: file.mimetype,
      fileExtension,
      filePath: file.path,
      storagePath: EMPLOYEE_APP_STORAGE_PATH,
    });
    return { url: response.url };
  }

  private async getAppId(payrollApiKey: string) {
    const app = await this.employeeAppRepo.findOne({
      where: {
        apiKey: payrollApiKey,
        status: 'active',
        isDeleted: false,
      },
    });

    if (!app) throw new AppInputException('Invalid API KEY');

    return app.id;
  }
}
