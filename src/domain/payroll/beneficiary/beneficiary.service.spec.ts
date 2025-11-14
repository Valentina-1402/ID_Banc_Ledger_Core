import { Test, TestingModule } from '@nestjs/testing';
import { BeneficiaryService } from './beneficiary.service';
import { INestApplication } from '@nestjs/common';
import { mock } from 'jest-mock-extended';
import { IntegrationTestService } from 'src/core/testing/integration-test.service';
import { DatabaseModule } from 'src/core/database/database.module';
import { UserModule } from 'src/domain/user/user.module';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { OrganizationMemberService } from 'src/domain/organization/members/organization-members.service';
import { PayrollRegistryRepository } from 'src/core/database/repositories/payroll/payroll-profile.repo';
import { APP_REPOSITORIES } from 'src/core/constants';
import OrganizationMemberModel from 'src/core/database/models/organization-member.model';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { PayrollBeneficiaryRepository } from 'src/core/database/repositories/payroll/payroll-beneficiary.repo';

describe('BeneficiaryService', () => {
  let service: BeneficiaryService;
  let app: INestApplication;
  let registryRepo: PayrollRegistryRepository;
  let userRepo: UserRepository;
  let beneficiaryRepo: PayrollBeneficiaryRepository;
  const organizationMembershipServiceMock = mock<OrganizationMemberService>();
  const walletServiceMock = mock<WalletService>();

  const integrationTestService = new IntegrationTestService();

  beforeAll(async () => {
    await integrationTestService.initialize();

    const module: TestingModule = await Test.createTestingModule({
      imports: [DatabaseModule, UserModule],
      providers: [
        {
          provide: OrganizationMemberService,
          useValue: organizationMembershipServiceMock,
        },
        {
          provide: WalletService,
          useValue: walletServiceMock,
        },
        BeneficiaryService,
      ],
    }).compile();

    app = module.createNestApplication();
    service = app.get<BeneficiaryService>(BeneficiaryService);
    registryRepo = app.get<PayrollRegistryRepository>(
      APP_REPOSITORIES.PAYROLL_REGISTRY,
    );
    userRepo = app.get<UserRepository>(APP_REPOSITORIES.USER);
    beneficiaryRepo = app.get<PayrollBeneficiaryRepository>(
      APP_REPOSITORIES.PAYROLL_BENEFICIARY,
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

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createBeneficiary', () => {
    it('should throw an error for invalid Payroll Registry', async () => {
      try {
        await service.createBeneficiary({
          userId: '90eed388-32eb-4871-94d3-429921a823a6',
          bankId: 'fake-bank-id',
          accountName: 'fake-account-name',
          accountNumber: 'fake-account-number',
          monthlySalary: 45000,
          organizationId: '90eed388-32eb-4871-94d3-429921a823a5',
        });
      } catch (e) {
        expect(e.validationErrors[0].description).toEqual(
          'Unrecognized PayrollRegistry!',
        );
      }
    });

    it('should throw an error for unrecognized user', async () => {
      const registry = await registryRepo.create({
        organizationId: 'f1b1cc60-620a-4233-adc3-f6187ae9a52d',
        organizationWalletId: 'de7a7948-d7d3-4847-9556-5e1ea1d8e663',
        organizationTaxWalletId: 'de7a7948-d7d3-4847-9556-5e1ea1d8e662',
        organizationPensionWalletId: 'de7a7948-d7d3-4847-9556-5e1ea1d8e664',
        organizationHealthInsuranceWalletId:
          'de7a7948-d7d3-4847-9556-5e1ea1d8e665',
        enabled: true,
        enabledNhf: false,
        enabledNhis: false,
        enabledPension: false,
        enabledTax: false,
      });

      try {
        await service.createBeneficiary({
          userId: 'de7a7948-d7d3-4847-9556-5e1ea1d8e669',
          bankId: 'fake-bank-id',
          accountName: 'fake-account-name',
          accountNumber: 'fake-account-number',
          monthlySalary: 45000,
          organizationId: registry.organizationId,
        });
      } catch (e) {
        expect(e.validationErrors[0].description).toEqual('Unrecognized User!');
      }
    });

    it('should create payroll beneficiary', async () => {
      const registry = await registryRepo.create({
        organizationId: 'f1b1cc60-620a-4233-adc3-f6187ae9a52d',
        organizationWalletId: 'de7a7948-d7d3-4847-9556-5e1ea1d8e663',
        organizationTaxWalletId: 'de7a7948-d7d3-4847-9556-5e1ea1d8e662',
        organizationPensionWalletId: 'de7a7948-d7d3-4847-9556-5e1ea1d8e664',
        organizationHealthInsuranceWalletId:
          'de7a7948-d7d3-4847-9556-5e1ea1d8e665',
        enabled: true,
        enabledNhf: false,
        enabledNhis: false,
        enabledPension: false,
        enabledTax: false,
      });

      const user = await userRepo.create({
        email: 'email@domain.com',
        password: 'passow=rd',
      });

      const orgMember = new OrganizationMemberModel();
      const fakeWallet = {
        accountNumber: '123453',
        ledgerAccountNumber: '30594332',
        walletId: 'de7a7948-d7d3-4847-9556-5e1ea1d8e660',
      };

      jest
        .spyOn(organizationMembershipServiceMock, 'isOrganizationMember')
        .mockResolvedValue(orgMember);
      jest
        .spyOn(walletServiceMock, 'createWallet')
        .mockResolvedValue(fakeWallet);

      await service.createBeneficiary({
        userId: user.id,
        bankId: 'fake-bank-id',
        accountName: 'fake-account-name',
        accountNumber: fakeWallet.accountNumber,
        monthlySalary: 45000,
        organizationId: registry.organizationId,
      });

      const createdBeneficiary = await beneficiaryRepo.findAll({});

      expect(createdBeneficiary.length).toEqual(1);
      expect(createdBeneficiary[0]?.accountNumber).toEqual(
        fakeWallet.accountNumber,
      );
    });
  });
});
