import { ServerResponse } from 'http';
import { pingDatabase } from '@repo/database-v2';
import { client as redisClient, pingRedis } from '@repo/redis';
import { ErrorMessage, HttpStatus, ResponseMessage } from '../constants/index.js';
import { ExtendedRequest, NextFunctionInterface } from '../interfaces/index.js';
import { isServerShuttingDown } from '../lifecycle/shutdown.js';
import { sendErrorResponse, sendSuccessResponse } from '../utils/index.js';

const PROBE_TIMEOUT_MS = 1500;

export const healthController = {
  health(_req: ExtendedRequest, res: ServerResponse) {
    sendSuccessResponse(res, {
      data: { status: 'ok', uptime: process.uptime() },
      message: ResponseMessage.HEALTH_CHECK_OK,
    });
  },

  live(_req: ExtendedRequest, res: ServerResponse) {
    sendSuccessResponse(res, {
      data: { status: 'live', uptime: process.uptime() },
      message: ResponseMessage.LIVENESS_OK,
    });
  },

  async ready(_req: ExtendedRequest, res: ServerResponse, next: NextFunctionInterface) {
    try {
      if (isServerShuttingDown()) {
        return sendErrorResponse(
          res,
          {
            message: ErrorMessage.SERVICE_UNAVAILABLE,
            data: { status: 'draining' },
          },
          HttpStatus.SERVICE_UNAVAILABLE
        );
      }

      const [dbUp, redisUp] = await Promise.all([
        pingDatabase(PROBE_TIMEOUT_MS),
        pingRedis(redisClient, PROBE_TIMEOUT_MS),
      ]);

      if (!dbUp || !redisUp) {
        return sendErrorResponse(
          res,
          {
            message: ErrorMessage.SERVICE_UNAVAILABLE,
            data: {
              status: 'not_ready',
              dependencies: {
                database: dbUp ? 'up' : 'down',
                redis: redisUp ? 'up' : 'down',
              },
            },
          },
          HttpStatus.SERVICE_UNAVAILABLE
        );
      }

      sendSuccessResponse(res, {
        data: {
          status: 'ready',
          dependencies: { database: 'up', redis: 'up' },
        },
        message: ResponseMessage.READINESS_OK,
      });
    } catch (err) {
      next(err);
    }
  },
};
