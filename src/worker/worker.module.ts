import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { TestProcessor } from './processors/test.processor';
import * as dotenv from 'dotenv';
import { PayedProcessor } from './processors/payed.processor';
import { DomainModule } from '../domain/domain.module';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from '../core/database/database.module';
import { redisService } from '../core/configs/redis.config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { LedgerProcessor } from './processors/ledger.processor';
import { RedisModule } from '../redis.module';
import { CacheModule } from '@nestjs/cache-manager';
import * as redisStore from 'cache-manager-redis-store';
import { ScheduleModule } from '@nestjs/schedule';
import { CronService } from './cronService';
import { PosTerminalModule } from 'src/domain/pos-terminal/pos-terminal.module';
import { WalletModule } from 'src/domain/wallet/wallet.module';
import { LittleModule } from 'src/apps/little/little.module';
import { TransactionLimitModule } from 'src/domain/transaction-limit/transaction-limit.module';
import { PayedPosModule } from 'src/apps/payed-pos/payed-pos.module';
import { LedgerModule } from 'src/domain/ledger/ledger.module';
import { SterlingProcessor } from './processors/sterling.processor';
import { RevstackModule } from 'src/apps/revstack/revstack.module';
import { IposModule } from 'src/apps/ipos/ipos.module';
import { StatementModule } from 'src/domain/statement/statement.module';
import { WorkerController } from './worker.controller';
import { PayrollProcessor } from './processors/payroll.processor';
import { PayrollModule } from 'src/domain/payroll/payroll.module';
import { SchoolablePayModule } from 'src/apps/schoolablepay/schoolablepay.module';
import { PalmpayProcessor } from './processors/palmpay.processor';

dotenv.config();

@Module({
  imports: [
    DatabaseModule,
    DomainModule,
    ConfigModule.forRoot({ isGlobal: true }),
    BullModule.registerQueue({
      name: 'ledger-report',
      redis: redisService,
    }),
    BullModule.registerQueue({
      name: 'payed-queue',
      redis: redisService,
    }),
    BullModule.registerQueue({
      name: 'ledger-queue',
      redis: redisService,
    }),
    BullModule.registerQueue({
      name: 'sterling-queue',
      redis: redisService,
    }),
    BullModule.registerQueue({
      name: 'payroll-queue',
      redis: redisService,
    }),
    BullModule.registerQueue({
      name: 'palmpay-queue',
      redis: redisService,
    }),
    CacheModule.register({
      isGlobal: true,
      store: redisStore,
      host: redisService.host,
      port: redisService.port,
      password: redisService.password,
    }),
    EventEmitterModule.forRoot(),
    RedisModule,
    ScheduleModule.forRoot(),
    PosTerminalModule,
    WalletModule,
    LittleModule,
    TransactionLimitModule,
    PayedPosModule,
    IposModule,
    LedgerModule,
    RevstackModule,
    StatementModule,
    PayrollModule,
    SchoolablePayModule,
  ],
  controllers: [WorkerController],
  providers: [
    TestProcessor,
    PayedProcessor,
    LedgerProcessor,
    SterlingProcessor,
    PayrollProcessor,
    PalmpayProcessor,
    CronService,
  ],
})
export class WorkerModule {}
