import { Redis } from 'ioredis';

export type RedisPurpose = 'app';

export interface RedisLogger {
  info: (obj: Record<string, unknown>, msg?: string) => void;
  warn: (obj: Record<string, unknown>, msg?: string) => void;
  error: (obj: Record<string, unknown>, msg?: string) => void;
}

const writeFallbackLog = (
  level: 'info' | 'warn' | 'error',
  obj: Record<string, unknown>,
  msg?: string
) => {
  const stream = level === 'info' ? process.stdout : process.stderr;
  stream.write(`${JSON.stringify({ level, module: 'redis', msg, ...obj })}\n`);
};

let redisLogger: RedisLogger = {
  info: (obj, msg) => writeFallbackLog('info', obj, msg),
  warn: (obj, msg) => writeFallbackLog('warn', obj, msg),
  error: (obj, msg) => writeFallbackLog('error', obj, msg),
};

export function setRedisLogger(logger: RedisLogger): void {
  redisLogger = logger;
}

const logRedisError = (purpose: RedisPurpose, err: unknown) => {
  const errorObj = err as { code?: string; message?: string };
  redisLogger.error(
    { purpose, code: errorObj.code ?? errorObj.message },
    `[redis:${purpose}] Redis client error`
  );
};

export function createRedis(purpose: RedisPurpose, opts: { url: string }): Redis {
  const client = new Redis(opts.url, {
    maxRetriesPerRequest: 2,
    connectTimeout: 5000,
    enableOfflineQueue: false,
    retryStrategy: times => Math.min(times * 200, 2000),
  });

  client.on('error', (err: unknown) => {
    logRedisError(purpose, err);
  });

  return client;
}

export const client = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: 2,
  connectTimeout: 5000,
  enableOfflineQueue: true,
  retryStrategy: times => Math.min(times * 200, 2000),
  lazyConnect: true,
});

client.on('error', (err: unknown) => {
  logRedisError('app', err);
});

export async function closeRedis(targetClient: Redis = client): Promise<void> {
  try {
    if (targetClient.status !== 'end') {
      await targetClient.quit();
    }
  } catch {
    try {
      targetClient.disconnect();
    } catch {
      // ignore force disconnect error
    }
  }
}
