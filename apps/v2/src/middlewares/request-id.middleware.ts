import { ServerResponse } from 'http';
import { env } from '../config/env.js';
import { HttpHeader } from '../constants/index.js';
import { ExtendedRequest, NextFunctionInterface } from '../interfaces/index.js';
import { getClientIp, runWithRequestContext } from '../utils/index.js';

export function requestIdMiddleware(
  req: ExtendedRequest,
  res: ServerResponse,
  next: NextFunctionInterface
) {
  const reqId = req.id ? String(req.id) : undefined;
  if (reqId) {
    res.setHeader(HttpHeader.REQUEST_ID, reqId);
  }
  const ip = getClientIp(req, env.TRUST_PROXY);
  runWithRequestContext({ reqId, ip }, next);
}
