import { AsyncLocalStorage } from 'node:async_hooks';
import type { IncomingMessage } from 'node:http';
import { HttpHeader } from '../constants/index.js';

const HEALTH_CHECK_PATHS = new Set(['/health', '/health/live', '/health/ready', '/api/v2/health']);

export interface RequestContext {
  reqId?: string;
  userId?: string;
  ip?: string;
}

const requestContextStorage = new AsyncLocalStorage<RequestContext>();

export function runWithRequestContext<T>(context: RequestContext, fn: () => T): T {
  return requestContextStorage.run(context, fn);
}

export function getRequestContext(): RequestContext | undefined {
  return requestContextStorage.getStore();
}

export function setRequestContextUser(userId: string): void {
  const store = requestContextStorage.getStore();
  if (store) {
    store.userId = userId;
  }
}

export function getClientIp(req: IncomingMessage, trustProxy: boolean): string | undefined {
  if (trustProxy) {
    const forwardedFor = req.headers[HttpHeader.FORWARDED_FOR];
    const firstForwarded = Array.isArray(forwardedFor)
      ? forwardedFor[0]
      : forwardedFor?.split(',')[0];
    const trimmedForwarded = firstForwarded?.trim();
    if (trimmedForwarded) {
      return trimmedForwarded;
    }

    const realIp = req.headers[HttpHeader.REAL_IP];
    const trimmedRealIp = (Array.isArray(realIp) ? realIp[0] : realIp)?.trim();
    if (trimmedRealIp) {
      return trimmedRealIp;
    }
  }

  return req.socket?.remoteAddress || undefined;
}

export function sanitizeUrlPath(rawUrl?: string): string | undefined {
  if (!rawUrl) return rawUrl;
  const queryIndex = rawUrl.indexOf('?');
  return queryIndex === -1 ? rawUrl : rawUrl.slice(0, queryIndex);
}

/** Returns true for liveness/readiness/health endpoints excluded from noisy logs and spans. */
export function isHealthCheckPath(rawUrl?: string): boolean {
  const path = sanitizeUrlPath(rawUrl);
  return path ? HEALTH_CHECK_PATHS.has(path) : false;
}
