import http from 'http';
import { pool } from '@repo/database-v2';
import { closeRedis } from '@repo/redis';
import { flushLoggerAndExit, logger } from '../middlewares/index.js';
import { shutdownTelemetry } from '../telemetry.js';

let draining = false;

export function isServerShuttingDown(): boolean {
  return draining;
}

export function registerGracefulShutdown(server: http.Server): void {
  let isShuttingDown = false;

  const shutdown = (signal: string, exitCode = 0) => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    draining = true;

    logger.warn(`${signal} received, shutting down gracefully`);

    const forceTimer = setTimeout(() => {
      logger.error('Graceful shutdown timed out, force terminating');
      flushLoggerAndExit(1);
    }, 10_000);
    forceTimer.unref();

    server.close(() => {
      void Promise.allSettled([pool.end(), closeRedis(), shutdownTelemetry()])
        .then(results => {
          const [poolResult, redisResult, telemetryResult] = results;

          if (poolResult.status === 'fulfilled') {
            logger.info('Database pool closed');
          } else {
            logger.error({ err: poolResult.reason }, 'Error closing database pool');
          }

          if (redisResult.status === 'fulfilled') {
            logger.info('Redis connection closed');
          } else {
            logger.error({ err: redisResult.reason }, 'Error closing Redis connection');
          }

          if (telemetryResult.status === 'rejected') {
            logger.error({ err: telemetryResult.reason }, 'Error shutting down telemetry');
          }

          clearTimeout(forceTimer);
          flushLoggerAndExit(exitCode);
        })
        .catch(err => {
          logger.error({ err }, 'Error during shutdown');
          clearTimeout(forceTimer);
          flushLoggerAndExit(1);
        });
    });
  };

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));

  process.on('uncaughtException', err => {
    logger.fatal({ err }, 'FATAL: Uncaught Exception');
    shutdown('UNCAUGHT_EXCEPTION', 1);
  });

  process.on('unhandledRejection', reason => {
    logger.fatal({ reason }, 'FATAL: Unhandled Rejection');
    shutdown('UNHANDLED_REJECTION', 1);
  });
}
