import { ServerResponse } from 'http';
import { ExtendedRequest, NextFunctionInterface } from '../interfaces/index.js';
import {
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
} from '../exceptions/index.js';
import { env } from '../config/env.js';
import { ErrorMessage } from '../constants/index.js';
import { getRequestContext, sanitizeUrlPath } from '../utils/index.js';
import { logger } from './logger.js';

export interface PostgresError extends Error {
  code: string;
  detail?: string;
  table?: string;
  column?: string;
  constraint?: string;
  hint?: string;
  schema?: string;
  position?: string;
}

export const isPostgresError = (err: unknown): err is PostgresError => {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    typeof (err as { code: unknown }).code === 'string'
  );
};

/**
 * Builds a safe error payload: generic message in production, detailed diagnostics in dev/staging.
 */
const buildDbErrorPayload = (textMessage: string, err: PostgresError) => {
  const isDev = env.NODE_ENV !== 'production';
  if (!isDev) {
    return { message: textMessage };
  }

  const details = {
    code: err.code,
    detail: err.detail ?? null,
    table: err.table ?? null,
    column: err.column ?? null,
    constraint: err.constraint ?? null,
    hint: err.hint ?? null,
    schema: err.schema ?? null,
    databaseError: err.message,
  };

  return {
    message: `${textMessage}: ${err.message}${err.detail ? ` (${err.detail})` : ''}`,
    error: err.message,
    data: details,
    ...(err.stack ? { stack: err.stack } : {}),
  };
};

/**
 * Middleware that intercepts PostgreSQL errors and translates them to standard HttpException instances
 * @export
 * @param {unknown} err
 * @param {ExtendedRequest} req
 * @param {ServerResponse} res
 * @param {NextFunctionInterface} next
 */
export function PostgresErrorHandler(
  err: unknown,
  req: ExtendedRequest,
  res: ServerResponse,
  next: NextFunctionInterface
) {
  if (!isPostgresError(err)) {
    next(err);
    return;
  }

  const isDev = env.NODE_ENV !== 'production';
  logger.error(
    {
      ...(isDev ? { err, detail: err.detail, column: err.column } : {}),
      dbCode: err.code,
      table: err.table,
      constraint: err.constraint,
      method: req.method,
      url: sanitizeUrlPath(req.url),
      ...(getRequestContext()?.reqId ? {} : { reqId: req.id }),
    },
    isDev
      ? `[DatabaseError] PostgreSQL error [${err.code}]: ${err.message}`
      : `[DatabaseError] PostgreSQL error [${err.code}]`
  );

  // 1. Unique constraint violation (duplicate key)
  if (err.code === '23505') {
    next(new ConflictException(buildDbErrorPayload(ErrorMessage.DB_DUPLICATE_RECORD, err)));
    return;
  }

  // 2. Foreign key violation
  if (err.code === '23503') {
    next(new BadRequestException(buildDbErrorPayload(ErrorMessage.DB_FOREIGN_KEY_VIOLATION, err)));
    return;
  }

  // 3. Not null violation
  if (err.code === '23502') {
    const fieldMsg =
      isDev && err.column
        ? `Required field "${err.column}" is missing`
        : ErrorMessage.DB_REQUIRED_FIELD_MISSING;
    next(new BadRequestException(buildDbErrorPayload(fieldMsg, err)));
    return;
  }

  // 4. Check constraint violation
  if (err.code === '23514') {
    next(
      new BadRequestException(buildDbErrorPayload(ErrorMessage.DB_CHECK_CONSTRAINT_FAILED, err))
    );
    return;
  }

  // 5. Invalid data format or type syntax (e.g. invalid UUID, invalid integer syntax)
  if (err.code === '22P02') {
    next(new BadRequestException(buildDbErrorPayload(ErrorMessage.DB_INVALID_FORMAT, err)));
    return;
  }

  // 6. Fallback for other database errors (syntax, connection, schema drift, etc.)
  next(new InternalServerErrorException(buildDbErrorPayload(ErrorMessage.DB_GENERIC_ERROR, err)));
}
