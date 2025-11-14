import { INestApplication } from '@nestjs/common';
import { AuditLogService } from './audit-log.service';
import { IntegrationTestService } from 'src/core/testing/integration-test.service';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseModule } from 'src/core/database/database.module';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from '../user/user.module';
import { AuditLogProvider } from './audit-log.provider';
import {
  AuditAuth,
  AuditLogEvents,
  AuditLogOutcomes,
} from './audit-log.constants';

describe('AuditLogService', () => {
  let auditService: AuditLogService;
  let app: INestApplication;
  const integrationTestService = new IntegrationTestService();

  beforeAll(async () => {
    await integrationTestService.initialize();

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        DatabaseModule,
        ConfigModule.forRoot({ isGlobal: true }),
        UserModule,
      ],
      providers: [...AuditLogProvider],
    }).compile();

    app = module.createNestApplication();
    auditService = app.get<AuditLogService>(AuditLogService);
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
    expect(auditService).toBeDefined();
  });

  describe('createAuditLog', () => {
    it('should successfully log a success outcome', async () => {
      const audit = await auditService.logAction({
        event: AuditLogEvents.FAMILY_CREATION,
        outcome: AuditLogOutcomes.SUCCESS,
        userId: '5c5758d3-754a-43db-ae67-77c9badafd06',
        description: 'Created a family succesfully',
        body: {
          familyName: 'Amadi',
        },
        authType: AuditAuth.JWT,
        user: 'ifeanyi',
        type: 'audit',
      });

      expect(audit).toBeDefined();
      expect(audit).toBeTruthy();
    });

    it('should successfully log a rejected outcome', async () => {
      const audit = await auditService.logAction({
        event: AuditLogEvents.FAMILY_CREATION,
        outcome: AuditLogOutcomes.REJECTED,
        userId: '5c5758d3-754a-43db-ae67-77c9badafd06',
        description: 'Could not create a family',
        body: {
          familyName: 'Amadi',
        },
        authType: AuditAuth.JWT,
        user: 'ifeanyi',
        type: 'audit',
      });

      expect(audit).toBeDefined();
      expect(audit).toBeTruthy();
    });

    it('should successfully log a failed outcome', async () => {
      const audit = await auditService.logAction({
        event: AuditLogEvents.FAMILY_CREATION,
        outcome: AuditLogOutcomes.FAILED,
        userId: '5c5758d3-754a-43db-ae67-77c9badafd06',
        description: 'Failed to create a family',
        body: {
          familyName: 'Amadi',
        },
        authType: AuditAuth.JWT,
        user: 'ifeanyi',
        type: 'audit',
      });

      expect(audit).toBeDefined();
      expect(audit).toBeTruthy();
    });
  });
});
