import * as otel from '@opentelemetry/api';

export const tracer = otel.trace.getTracer(
  `${process.env.UPTRACE_APP_NAME}`,
  process.env.UPTRACE_SERVICE_VERSION,
);
