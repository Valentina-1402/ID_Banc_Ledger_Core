import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import * as redisStore from 'cache-manager-redis-store';
import { SentryModule } from '@sentry/nestjs/setup';

import { AppController, HomeController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './core/database/database.module';
import * as dotenv from 'dotenv';
import { DomainModule } from './domain/domain.module';
import { NotificationModule } from './domain/notification/notification.module';
import { BullModule } from '@nestjs/bull';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { RedisModule } from './redis.module';
import { BlacklistedTokenMiddleware } from './core/middlewares/blacklisted-tokens-middleware';
import { CacheModule } from '@nestjs/cache-manager';
import { SupabaseFileUploadService } from './core/services/supabase-file-upload.service';
import { LoggerMiddleware } from './core/middlewares/http-logger.middleware';
import { redisService } from './core/configs/redis.config';
import { MulterModule } from '@nestjs/platform-express';
import { AppsModule } from './apps/apps.module';
import { HealthModule } from './health-check/health.module';
// import { TriggerDevControllers } from './core/trigger-dev/trigger.config';

dotenv.config({});

@Module({
  imports: [
    SentryModule.forRoot(),
    ConfigModule.forRoot({ isGlobal: true }),
    // LoggerModule.forRoot({
    //   pinoHttp : {
    //     customProps: (req, res) => ({
    //       context: 'HTTP',
    //     }),
    //     transport : {
    //       target : 'pino-class',
    //       options : {
    //         singleLine : false
    //       }
    //     }
    //   }
    // }),
    MulterModule.register({
      dest: './uploads', // Destination folder for uploaded files
    }),
    DatabaseModule,
    BullModule.forRoot({
      redis: redisService,
    }),
    CacheModule.register({
      isGlobal: true,
      store: redisStore,
      host: redisService.host,
      port: redisService.port,
      password: redisService.password,
    }),
    // TriggerDevModule.registerAsync({
    //   inject: [ConfigService],
    //   useFactory: (config: ConfigService) => ({
    //     id: 'my-nest-app',
    //     apiKey: config.getOrThrow('TRIGGER_API_KEY'),
    //     apiUrl: config.getOrThrow('TRIGGER_API_URL'),
    //     verbose: false,
    //     ioLogLocalEnabled: true,
    //   }),
    // }),
    DomainModule,
    NotificationModule,
    EventEmitterModule.forRoot(),
    RedisModule,
    HealthModule,
    AppsModule,
  ],
  controllers: [AppController, HomeController],
  providers: [AppService, SupabaseFileUploadService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
    consumer.apply(BlacklistedTokenMiddleware).forRoutes('*');
  }
}
