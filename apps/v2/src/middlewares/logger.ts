import { isSpanContextValid, trace } from '@opentelemetry/api';
import crypto from 'node:crypto';
import { IncomingMessage, ServerResponse } from 'node:http';
import pino from 'pino';
import { pinoHttp, stdSerializers } from 'pino-http';
import { env } from '../config/env.js';
import { HttpHeader } from '../constants/index.js';
import { getRequestContext, isHealthCheckPath, sanitizeUrlPath } from '../utils/index.js';

const SENSITIVE_FIELDS = [
  'password',
  'token',
  'secret',
  'refreshToken',
  'accessToken',
  'idToken',
  'creditCard',
  'email',
  'otp',
  'code',
  'phoneNumber',
];

const redactPaths = [
  `req.headers.${HttpHeader.AUTHORIZATION}`,
  `req.headers.${HttpHeader.COOKIE}`,
  `req.headers["${HttpHeader.API_KEY}"]`,
  `res.headers["${HttpHeader.SET_COOKIE}"]`,
  `res.headers.${HttpHeader.SET_COOKIE}`,
  '*.*password',
  ...SENSITIVE_FIELDS.flatMap(field => [field, `*.${field}`, `*.*.${field}`]),
];

export const logger = pino({
  level: env.NODE_ENV === 'production' ? 'info' : 'debug',
  base: { service: 'turbo-doc-api' },
  mixin: () => {
    const store = getRequestContext();
    const spanContext = trace.getActiveSpan()?.spanContext();
    const hasValidSpan = spanContext ? isSpanContextValid(spanContext) : false;

    if (!store && !hasValidSpan) return {};

    return {
      ...(store?.reqId ? { reqId: store.reqId } : {}),
      ...(store?.userId ? { userId: store.userId } : {}),
      ...(store?.ip ? { ip: store.ip } : {}),
      ...(hasValidSpan && spanContext
        ? { traceId: spanContext.traceId, spanId: spanContext.spanId }
        : {}),
    };
  },
  redact: {
    paths: redactPaths,
    remove: true,
  },
  ...(env.NODE_ENV !== 'production' && {
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:standard',
        ignore: 'pid,hostname,service',
      },
    },
  }),
});

const REQUEST_ID_REGEX = /^[a-zA-Z0-9-_]{8,64}$/;

export const httpLogger = pinoHttp({
  logger,
  genReqId: (req: IncomingMessage) => {
    const incomingId = req.headers[HttpHeader.REQUEST_ID];
    if (typeof incomingId === 'string' && REQUEST_ID_REGEX.test(incomingId)) {
      return incomingId;
    }
    return crypto.randomUUID();
  },
  serializers: {
    err: stdSerializers.err,
    req: (req: IncomingMessage) => ({
      id: (req as { id?: unknown }).id,
      method: req.method,
      url: sanitizeUrlPath(req.url),
    }),
    res: (res: ServerResponse) => ({
      statusCode: res.statusCode,
    }),
  },
  customLogLevel: (_req: IncomingMessage, res: ServerResponse, err?: Error) => {
    if (res.statusCode >= 500 || err) return 'error';
    if (res.statusCode >= 400) return 'warn';
    return 'info';
  },
  autoLogging: {
    ignore: (req: IncomingMessage) => isHealthCheckPath(req.url),
  },
});

export function flushLoggerAndExit(exitCode: number): void {
  let exited = false;
  const exitNow = () => {
    if (exited) return;
    exited = true;
    process.exit(exitCode);
  };

  const flushTimer = setTimeout(exitNow, 1_000);
  flushTimer.unref();

  try {
    logger.flush(() => {
      clearTimeout(flushTimer);
      exitNow();
    });
  } catch {
    clearTimeout(flushTimer);
    exitNow();
  }
}
