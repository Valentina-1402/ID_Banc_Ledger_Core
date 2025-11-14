import { Test, TestingModule } from '@nestjs/testing';
import { PayrollService } from './payroll.service';
import { INestApplication } from '@nestjs/common';
import { OrganizationMemberService } from '../organization/members/organization-members.service';
import { WalletService } from '../wallet/wallet.service';
import { mock } from 'jest-mock-extended';
import { IntegrationTestService } from 'src/core/testing/integration-test.service';
import { DatabaseModule } from 'src/core/database/database.module';
import { UserModule } from '../user/user.module';
import { BeneficiaryService } from './beneficiary/beneficiary.service';
import { ItemAddonService } from './item-addon/item-addon.service';
import { SnapshotService } from './snapshot/snapshot.service';
import { OrganizationService } from '../organization/organization.service';
import { BullModule } from '@nestjs/bull';
import { redisService } from 'src/core/configs/redis.config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { SvixIntegrationEventBusService } from '../notification/event/svix/svix-integration-event-bus.service';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { APP_REPOSITORIES } from 'src/core/constants';
import { PayrollProfileRepository } from 'src/core/database/repositories/payroll/payroll-profile.repo';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import OrganizationMemberModel from 'src/core/database/models/organization-member.model';
import { PayrollSnapshot } from './snapshot/types';
import { PAYROLL_STATUS } from 'src/core/types/enums/payroll.enums';
import { PayrollRepository } from 'src/core/database/repositories/payroll/payroll.repo';
import { WalletStatus } from 'src/core/types/enums';

describe('PayrollService', () => {
  let service: PayrollService;
  let beneficiaryService: BeneficiaryService;
  let app: INestApplication;
  let orgRepo: OrganizationRepository;
  let userRepo: UserRepository;
  let registryRepo: PayrollProfileRepository;
  let payrollRepo: PayrollRepository;
  const organizationMembershipServiceMock = mock<OrganizationMemberService>();
  const organizationServiceMock = mock<OrganizationService>();
  const walletServiceMock = mock<WalletService>();
  const svixServiceMock = mock<SvixIntegrationEventBusService>();

  const integrationTestService = new IntegrationTestService();

  beforeAll(async () => {
    await integrationTestService.initialize();

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        DatabaseModule,
        UserModule,
        BullModule.registerQueue({
          name: 'payroll-queue',
          redis: redisService,
        }),
        // NotificationModule,
        EventEmitterModule.forRoot(),
      ],
      providers: [
        {
          provide: OrganizationMemberService,
          useValue: organizationMembershipServiceMock,
        },
        {
          provide: WalletService,
          useValue: walletServiceMock,
        },
        {
          provide: OrganizationService,
          useValue: organizationServiceMock,
        },
        {
          provide: SvixIntegrationEventBusService,
          useValue: svixServiceMock,
        },
        BeneficiaryService,
        PayrollService,
        ItemAddonService,
        SnapshotService,
      ],
    }).compile();

    app = module.createNestApplication();
    service = app.get<PayrollService>(PayrollService);
    beneficiaryService = app.get<BeneficiaryService>(BeneficiaryService);
    orgRepo = app.get<OrganizationRepository>(APP_REPOSITORIES.ORGANIZATION);
    userRepo = app.get<UserRepository>(APP_REPOSITORIES.USER);
    payrollRepo = app.get<PayrollRepository>(APP_REPOSITORIES.PAYROLL);
    registryRepo = app.get<PayrollProfileRepository>(
      APP_REPOSITORIES.PAYROLL_PROFILE,
    );
  });

  afterAll(async () => {
    await integrationTestService.cleanUpTestService();
    app.close();
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    await integrationTestService.cleanAllTables();
  });

  async function generateTestPayroll(params?: {
    numberOfBeneficiaries?: number;
  }): Promise<PayrollSnapshot> {
    const beneficiaryCount =
      params && params.numberOfBeneficiaries ? params.numberOfBeneficiaries : 1;
    const org = await orgRepo.create({
      name: 'test org',
      size: 20,
      ownerId: '5d48a75a-0ee5-4cd9-84aa-68da88ae9a4c',
    });

    const taxWallet = {
      accountNumber: '344933',
      ledgerAccountNumber: '94834934',
      walletId: '1229d9a5-0964-46ee-902c-695f241be7a9',
    };

    const pensionWallet = {
      accountNumber: '344933',
      ledgerAccountNumber: '94834934',
      walletId: '1229d9a5-0964-46ee-902c-695f241be7a9',
    };

    const healthInsuranceWallet = {
      accountNumber: '344933',
      ledgerAccountNumber: '94834934',
      walletId: '1229d9a5-0964-46ee-902c-695f241be7a9',
    };

    jest
      .spyOn(organizationServiceMock, 'findById')
      .mockResolvedValue(org.dataValues);
    jest.spyOn(walletServiceMock, 'createWallet').mockResolvedValue(taxWallet);
    jest
      .spyOn(walletServiceMock, 'createWallet')
      .mockResolvedValue(pensionWallet);
    jest
      .spyOn(walletServiceMock, 'createWallet')
      .mockResolvedValue(healthInsuranceWallet);

    const orgMember = new OrganizationMemberModel();
    const fakeWallet = {
      accountNumber: '123453',
      ledgerAccountNumber: '30594332',
      walletId: 'de7a7948-d7d3-4847-9556-5e1ea1d8e660',
    };

    jest
      .spyOn(organizationMembershipServiceMock, 'isOrganizationMember')
      .mockResolvedValue(orgMember);
    jest.spyOn(walletServiceMock, 'createWallet').mockResolvedValue(fakeWallet);

    await service.activatePayrollForOrganization({
      organizationId: org.id,
      organizationWalletId: 'bd7a62c9-43c6-4348-9053-c09fe9bf823f',
    });

    const payrollRegistry = await registryRepo.findByOrganizationId(org.id);

    expect(payrollRegistry).toBeDefined();

    try {
      for (let i = 0; i < beneficiaryCount; i++) {
        const user = await userRepo.create({
          email: `email${i}@domain.com`,
          password: 'passow=rd',
        });

        await beneficiaryService.createBeneficiary({
          userId: user.id,
          bankId: 'fake-bank-id',
          accountName: 'fake-account-name',
          accountNumber: 'fake-account-number',
          monthlySalary: 45000 * (i + 1),
          organizationId: payrollRegistry?.organizationId ?? '',
        });
      }

      const payroll = await service.generatePayroll({
        organizationId: payrollRegistry?.organizationId ?? '',
        payrollMonth: 6,
        payrollYear: 2022,
      });

      return payroll;
    } catch (e) {
      console.log(e);
      throw e;
    }
  }

  function customWait(numberOfSeconds: number): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve();
      }, numberOfSeconds * 1000);
    });
  }

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('activatePayrollForOrganisation', () => {
    it('throws an error for unrecognized organization', async () => {
      // const fakeOrganization = fabricateOrganizationEntity({});

      try {
        await service.activatePayrollForOrganization({
          organizationId: 'fakeOrganization id',
          organizationWalletId: 'fake-wallet-id',
        });
      } catch (e) {
        expect(e.validationErrors[0].description).toEqual(
          'Unrecognized Organization!',
        );
      }
    });

    it('should activate payroll for an organisation', async () => {
      const org = await orgRepo.create({
        name: 'test org',
        size: 20,
        ownerId: '5d48a75a-0ee5-4cd9-84aa-68da88ae9a4c',
      });

      const taxWallet = {
        accountNumber: '344933',
        ledgerAccountNumber: '94834934',
        walletId: '1229d9a5-0964-46ee-902c-695f241be7a9',
      };

      const pensionWallet = {
        accountNumber: '344933',
        ledgerAccountNumber: '94834934',
        walletId: '1229d9a5-0964-46ee-902c-695f241be7a9',
      };

      const healthInsuranceWallet = {
        accountNumber: '344933',
        ledgerAccountNumber: '94834934',
        walletId: '1229d9a5-0964-46ee-902c-695f241be7a9',
      };

      jest
        .spyOn(organizationServiceMock, 'findById')
        .mockResolvedValue(org.dataValues);
      jest
        .spyOn(walletServiceMock, 'createWallet')
        .mockResolvedValue(taxWallet);
      jest
        .spyOn(walletServiceMock, 'createWallet')
        .mockResolvedValue(pensionWallet);
      jest
        .spyOn(walletServiceMock, 'createWallet')
        .mockResolvedValue(healthInsuranceWallet);

      await service.createPayrollProfile({
        name: 'profile',
        chargeProfileId: '',
        organizationId: org.id,
        organizationWalletId: 'bd7a62c9-43c6-4348-9053-c09fe9bf823f',
      });

      const payrollRegistry = await registryRepo.findByOrganizationId(org.id);

      expect(payrollRegistry).toBeDefined();
      expect(org).toBeDefined();
    });
  });

  describe('generatePayroll', () => {
    it('should generate a new payroll for an organisation', async () => {
      const payroll = await generateTestPayroll();

      expect(payroll).toBeDefined();
      expect(payroll.employeeCount).toBe(1);
      expect(payroll.totalGrossSalary).toEqual(45000);
    });
  });

  describe('executePayroll', () => {
    it('should execute a payroll by Id', async () => {
      const payrollSnapshot = await generateTestPayroll();

      jest
        .spyOn(walletServiceMock, 'getUserAccountByWalletId')
        .mockResolvedValue({
          walletId: '1d860882-fe6f-4c43-8366-27b76f7a9016',
          accountNumber: '0049584343',
          ledgerAccountNumber: '8859485945',
          ownerId: '1d860882-fe6f-4c43-8366-27b76f7a9019',
          balance: '2000',
          accountName: 'some name',
          currency: 'NGN',
          createdAt: '',
          walletProviders: [],
          status: WalletStatus.ACTIVE,
          organizationId: '',
        });
      jest
        .spyOn(walletServiceMock, 'walletToWalletTransfer')
        .mockResolvedValue({
          successful: true,
          txId: '1d860882-fe6f-4c43-8366-27b76f7a9015',
        });

      await service.updatePayrollStatus({
        payrollId: payrollSnapshot.id,
        status: PAYROLL_STATUS.APPROVED,
      });

      await service.executePayroll({ payrollId: payrollSnapshot.id });

      const payrollExecutedSnapshot = await service.getPayrollById({
        id: payrollSnapshot.id,
      });

      const executedPayroll = await payrollRepo.findByPk(payrollSnapshot.id);

      expect(payrollExecutedSnapshot.executed).toBeTruthy();
      expect(payrollExecutedSnapshot.payslips.length).toEqual(1);
      expect(executedPayroll).toBeDefined();
      expect(executedPayroll?.executed).toBe(true);
    });
  });

  describe('activatePayrollParameters', () => {
    it('should activate payroll params for beneficiary', async () => {
      const payrollSnapshot = await generateTestPayroll({
        numberOfBeneficiaries: 3,
      });

      jest
        .spyOn(walletServiceMock, 'getUserAccountByWalletId')
        .mockResolvedValue({
          walletId: '1d860882-fe6f-4c43-8366-27b76f7a9016',
          accountNumber: '0049584343',
          ledgerAccountNumber: '8859485945',
          ownerId: '1d860882-fe6f-4c43-8366-27b76f7a9019',
          balance: '2000',
          accountName: 'some name',
          currency: 'NGN',
          createdAt: '',
          walletProviders: [],
          status: WalletStatus.ACTIVE,
          organizationId: '',
        });
      jest
        .spyOn(walletServiceMock, 'walletToWalletTransfer')
        .mockResolvedValue({
          successful: true,
          txId: '1d860882-fe6f-4c43-8366-27b76f7a9015',
        });

      await service.activatePayrollParameters({
        organizationId: payrollSnapshot.payrollRegistry.organizationId,
        tax: true,
      });

      await service.activatePayrollParameters({
        organizationId: payrollSnapshot.payrollRegistry.organizationId,
        beneficiaryId: payrollSnapshot.payslips[0].payrollBeneficiary.id,
        tax: true,
        pension: true,
      });

      // await service.updatePayrollStatus({
      //   payrollId: payrollSnapshot.id,
      //   status: PAYROLL_STATUS.APPROVED,
      // });

      // await service.executePayroll({ payrollId: payrollSnapshot.id });

      await customWait(5);

      const payrollUpdatedSnapshot = await service.getPayrollById({
        id: payrollSnapshot.id,
      });

      const dbPayroll = await payrollRepo.findByPk(payrollSnapshot.id);

      console.log(dbPayroll, payrollUpdatedSnapshot);

      // expect(service.recomputePayrollForBeneficiary).toHaveBeenCalledTimes(1);
      expect(payrollUpdatedSnapshot.totalGrossSalary).toEqual(
        dbPayroll?.totalGrossSalary,
      );
      expect(payrollUpdatedSnapshot.totalNetSalary).toEqual(
        dbPayroll?.totalNetSalary,
      );
    });
  });

  describe('executePayrollTaxAndDeductions', () => {
    it('should fail when payroll is not executed', async () => {
      const payrollSnapshot = await generateTestPayroll();

      try {
        await service.executePayrollTaxAndDeductions({
          payrollId: payrollSnapshot.id,
          tax: true,
          pension: false,
          healthInsurance: true,
        });
      } catch (e) {
        expect(e.validationErrors[0].description).toEqual(
          'Payroll not executed!',
        );
      }
    });

    it('should fail when Tax and deductions are already paid!', async () => {
      const payrollSnapshot = await generateTestPayroll();

      jest
        .spyOn(walletServiceMock, 'getUserAccountByWalletId')
        .mockResolvedValue({
          walletId: '1d860882-fe6f-4c43-8366-27b76f7a9016',
          accountNumber: '0049584343',
          ledgerAccountNumber: '8859485945',
          ownerId: '1d860882-fe6f-4c43-8366-27b76f7a9019',
          balance: '2000',
          accountName: 'some name',
          currency: 'NGN',
          createdAt: '',
          walletProviders: [],
          status: WalletStatus.ACTIVE,
          organizationId: '',
        });
      jest
        .spyOn(walletServiceMock, 'walletToWalletTransfer')
        .mockResolvedValue({
          successful: true,
          txId: '1d860882-fe6f-4c43-8366-27b76f7a9015',
        });

      await service.updatePayrollStatus({
        payrollId: payrollSnapshot.id,
        status: PAYROLL_STATUS.APPROVED,
      });

      await service.executePayroll({ payrollId: payrollSnapshot.id });

      const dbPayroll = await payrollRepo.findByPk(payrollSnapshot.id);

      expect(dbPayroll).toBeDefined();

      dbPayroll?.set({
        taxPaid: true,
        pensionPaid: true,
        healthInsurancePaid: true,
      });

      await dbPayroll?.save();

      try {
        await service.executePayrollTaxAndDeductions({
          payrollId: payrollSnapshot.id,
          tax: true,
          pension: false,
          healthInsurance: true,
        });
      } catch (e) {
        console.log(e);
        expect(e.validationErrors[0].description).toEqual(
          'Tax and deductions already paid!',
        );
      }
    });

    it('should execute payroll tax and deductions', async () => {
      const payrollSnapshot = await generateTestPayroll({
        numberOfBeneficiaries: 3,
      });

      jest
        .spyOn(walletServiceMock, 'getUserAccountByWalletId')
        .mockResolvedValue({
          walletId: '1d860882-fe6f-4c43-8366-27b76f7a9016',
          accountNumber: '0049584343',
          ledgerAccountNumber: '8859485945',
          ownerId: '1d860882-fe6f-4c43-8366-27b76f7a9019',
          balance: '2000',
          accountName: 'some name',
          currency: 'NGN',
          createdAt: '',
          walletProviders: [],
          status: WalletStatus.ACTIVE,
          organizationId: '',
        });
      jest
        .spyOn(walletServiceMock, 'walletToWalletTransfer')
        .mockResolvedValue({
          successful: true,
          txId: '1d860882-fe6f-4c43-8366-27b76f7a9015',
        });

      await service.updatePayrollStatus({
        payrollId: payrollSnapshot.id,
        status: PAYROLL_STATUS.APPROVED,
      });

      await service.executePayroll({ payrollId: payrollSnapshot.id });

      await service.executePayrollTaxAndDeductions({
        payrollId: payrollSnapshot.id,
        tax: true,
        pension: false,
        healthInsurance: true,
      });

      const updatedPayroll = await payrollRepo.findByPk(payrollSnapshot.id);

      expect(updatedPayroll?.taxPaid).toEqual(true);
      expect(updatedPayroll?.pensionPaid).toEqual(false);
      expect(updatedPayroll?.healthInsurancePaid).toEqual(true);
    });
  });
});
