import { ServerResponse } from 'http';
import { ErrorMessage, HttpStatus } from '../constants/index.js';
import { ExtendedRequest } from '../interfaces/index.js';
import { getRequestContext, sanitizeUrlPath, sendErrorResponse } from '../utils/index.js';
import { logger } from './logger.js';

export function notFoundMiddleware(req: ExtendedRequest, res: ServerResponse) {
  logger.warn(
    {
      method: req.method,
      url: sanitizeUrlPath(req.url),
      ...(getRequestContext()?.reqId ? {} : { reqId: req.id }),
    },
    ErrorMessage.ROUTE_NOT_FOUND
  );
  sendErrorResponse(res, { message: ErrorMessage.ROUTE_NOT_FOUND }, HttpStatus.NOT_FOUND);
}
