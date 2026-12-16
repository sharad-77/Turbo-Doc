import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http';
import { IORedisInstrumentation } from '@opentelemetry/instrumentation-ioredis';
import { PgInstrumentation } from '@opentelemetry/instrumentation-pg';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { BatchSpanProcessor, TraceIdRatioBasedSampler } from '@opentelemetry/sdk-trace';
import {
  ATTR_DEPLOYMENT_ENVIRONMENT_NAME,
  ATTR_SERVICE_NAME,
} from '@opentelemetry/semantic-conventions';
import { env } from './config/env.js';
import { isHealthCheckPath } from './utils/request-context.util.js';

let sdk: NodeSDK | null = null;

if (env.OTEL_ENABLED) {
  const baseEndpoint = env.OTEL_EXPORTER_OTLP_ENDPOINT.replace(/\/+$/, '');

  const traceExporter = new OTLPTraceExporter({
    url: `${baseEndpoint}/v1/traces`,
    timeoutMillis: 5_000,
  });

  const metricReader = new PeriodicExportingMetricReader({
    exporter: new OTLPMetricExporter({
      url: `${baseEndpoint}/v1/metrics`,
      timeoutMillis: 5_000,
    }),
    exportIntervalMillis: 30_000,
  });

  sdk = new NodeSDK({
    resource: resourceFromAttributes({
      [ATTR_SERVICE_NAME]: env.OTEL_SERVICE_NAME,
      [ATTR_DEPLOYMENT_ENVIRONMENT_NAME]: env.NODE_ENV,
    }),
    sampler: new TraceIdRatioBasedSampler(env.OTEL_TRACES_SAMPLER_RATIO),
    spanProcessors: [
      new BatchSpanProcessor({
        exporter: traceExporter,
        maxQueueSize: 512,
        maxExportBatchSize: 128,
        exportTimeoutMillis: 5_000,
      }),
    ],
    metricReaders: [metricReader],
    instrumentations: [
      new HttpInstrumentation({
        ignoreIncomingRequestHook: req => isHealthCheckPath(req.url),
      }),
      new PgInstrumentation({
        // Never capture raw SQL parameters in spans.
        enhancedDatabaseReporting: false,
      }),
      new IORedisInstrumentation({
        dbStatementSerializer: (cmdName, cmdArgs) => {
          // Keep command + key preview only so cache values or tokens never enter spans.
          const firstArg = cmdArgs[0];
          const keyPreview =
            typeof firstArg === 'string' || typeof firstArg === 'number'
              ? String(firstArg).slice(0, 64)
              : Buffer.isBuffer(firstArg)
                ? '<buffer>'
                : '';
          return keyPreview ? `${cmdName} ${keyPreview}` : cmdName;
        },
      }),
    ],
  });

  sdk.start();
}

/** Flush pending OTel spans/metrics with a bounded timeout during graceful shutdown. */
export async function shutdownTelemetry(): Promise<void> {
  if (!sdk) return;
  await Promise.race([
    sdk.shutdown().catch(() => undefined),
    new Promise<void>(resolve => {
      const timer = setTimeout(resolve, 3_000);
      timer.unref();
    }),
  ]);
}
