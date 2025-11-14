// import './sentry-instrument';
// import './hyperdx-instrument';

import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { dbConfigSchema, dbVariables } from './core/utils/dbConfigsValidation';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { useContainer } from 'class-validator';
import { ValidationPipe } from '@nestjs/common';
// import * as Sentry from '@sentry/node';
import { SentryFilter } from './sentry.filter';
// import { useApitally } from 'apitally/nestjs';
// import { Logger } from 'nestjs-pino';
import helmet from 'helmet';
import * as uptrace from '@uptrace/node';
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http';
import { ExpressInstrumentation } from '@opentelemetry/instrumentation-express';
import { NestInstrumentation } from '@opentelemetry/instrumentation-nestjs-core';
import { AuditInterceptor } from './core/interceptors/audit.interceptor';
import { getBodyParserOptions } from '@nestjs/platform-express/adapters/utils/get-body-parser-options.util';
import { json, urlencoded } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: true,
    bufferLogs: true,
    bodyParser: false,
  });

  // app.useLogger(app.get(Logger));
  app.enableCors();
  app.useGlobalInterceptors(new AuditInterceptor());

  // const expressInstance = app.getHttpAdapter().getInstance();

  // useApitally(expressInstance, {
  //   clientId: process.env.APITALLY_CLIENT_ID ?? '',
  //   env: process.env.NODE_ENV,
  // });

  // uptrace config
  uptrace.configureOpentelemetry({
    dsn: process.env.UPTRACE_DSN,
    serviceName: process.env.OTEL_SERVICE_NAME,
    serviceVersion: process.env.UPTRACE_SERVICE_VERSION,
    deploymentEnvironment: 'production',
    instrumentations: [
      new HttpInstrumentation(),
      new ExpressInstrumentation(),
      new NestInstrumentation(),
    ],
  });

  await dbConfigSchema.validate(dbVariables);

  const port = process.env.PORT || 6000;

  const config = new DocumentBuilder()
    .setTitle('Schoolable Ledger system API')
    .setDescription('Schoolable Ledger System Implementation')
    .setVersion('1.0')
    .addTag('Ledger')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
    })
    .addApiKey(
      {
        type: 'apiKey',
        in: 'header',
        name: 'x-api-key',
      },
      'x-api-key',
    )
    .addSecurity('x-pos-key', {
      type: 'apiKey',
      in: 'header',
      name: 'x-pos-key',
    })
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('swagger', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  // Initialize Sentry
  // Sentry.init({
  //   dsn: process.env.SENTRY_DNS,
  // });

  // Import the filter globally, capturing all exceptions on all routes
  const { httpAdapter } = app.get(HttpAdapterHost);
  app.useGlobalFilters(new SentryFilter(httpAdapter));

  useContainer(app.select(AppModule), { fallbackOnErrors: true });

  app.useGlobalPipes(new ValidationPipe());

  app.use(helmet());

  app.use(json(getBodyParserOptions(true, { limit: '40mb' })));
  app.use(
    urlencoded(getBodyParserOptions(true, { extended: true, limit: '40mb' })),
  );

  await app.listen(port);
}
bootstrap();
