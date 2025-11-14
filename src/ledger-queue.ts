import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { LedgerQueueModule } from './ledger-queue/ledger-queue.module';
import * as Sentry from '@sentry/node';
import { SentryFilter } from './sentry.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(
    LedgerQueueModule,
  );

  // Initialize Sentry by passing the DNS included in the .env
  Sentry.init({
    dsn: process.env.SENTRY_DNS,
  });

  // Import the filter globally, capturing all exceptions on all routes
  const { httpAdapter } = app.get(HttpAdapterHost);
  app.useGlobalFilters(new SentryFilter(httpAdapter));

  await app.listen(process.env.LEDGER_QUEUE_HTTP_PORT ?? 3002);
  console.debug(`Ledger Queue is running on ${await app.getUrl()}`);
}
bootstrap();
