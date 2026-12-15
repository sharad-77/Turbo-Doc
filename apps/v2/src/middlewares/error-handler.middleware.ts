import { ServerResponse } from 'http';
import { env } from '../config/env.js';
import { ErrorMessage, HttpStatus } from '../constants/index.js';
import { ExtendedRequest, NextFunctionInterface } from '../interfaces/index.js';
import { getRequestContext, sanitizeUrlPath, sendErrorResponse } from '../utils/index.js';
import { logger } from './logger.js';

export function errorHandlerMiddleware(
  err: unknown,
  req: ExtendedRequest,
  res: ServerResponse,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunctionInterface
) {
  const isDev = env.NODE_ENV !== 'production';
  const errorObj = err as { message?: string | { message?: string }; stack?: string } | null;
  const rawMessage =
    (typeof errorObj?.message === 'object' ? errorObj.message?.message : errorObj?.message) ||
    ErrorMessage.INTERNAL_SERVER_ERROR;
  const safeMessage =
    typeof rawMessage === 'string' ? rawMessage : ErrorMessage.INTERNAL_SERVER_ERROR;

  const errorBody: { data?: unknown; message: string } = isDev
    ? {
        message: safeMessage,
        ...(env.NODE_ENV === 'development' && errorObj?.stack ? { data: errorObj.stack } : {}),
      }
    : { message: ErrorMessage.INTERNAL_SERVER_ERROR };

  logger.error(
    {
      ...(isDev ? { err } : { errorName: err instanceof Error ? err.name : typeof err }),
      method: req.method,
      url: sanitizeUrlPath(req.url),
      ...(getRequestContext()?.reqId ? {} : { reqId: req.id }),
    },
    isDev
      ? `[UnhandledError] ${typeof rawMessage === 'object' ? JSON.stringify(rawMessage) : rawMessage}`
      : `[UnhandledError] ${ErrorMessage.INTERNAL_SERVER_ERROR}`
  );
  return sendErrorResponse(res, errorBody, HttpStatus.INTERNAL_SERVER_ERROR);
}
