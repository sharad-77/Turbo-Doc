import { ServerResponse } from 'http';
import { auth, fromNodeHeaders } from '@repo/auth-v2';
import { ErrorMessage } from '../constants/index.js';
import { ExtendedRequest, NextFunctionInterface } from '../interfaces/index.js';
import { UnauthorizedException } from '../exceptions/index.js';
import { logger } from './logger.js';
import { setRequestContextUser } from '../utils/request-context.util.js';

export async function requireAuth(
  req: ExtendedRequest,
  _res: ServerResponse,
  next: NextFunctionInterface
) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      logger.warn(
        {
          event: 'auth.session.check',
          outcome: 'failure',
          reason: 'missing_or_invalid_session',
        },
        'Auth session check failed'
      );
      return next(new UnauthorizedException(ErrorMessage.AUTHENTICATION_REQUIRED));
    }

    const maxAgeMs = 30 * 24 * 60 * 60 * 1000;
    if (Date.now() - new Date(session.session.createdAt).getTime() > maxAgeMs) {
      logger.warn(
        {
          event: 'auth.session.expired',
          outcome: 'failure',
          reason: 'session_max_age_exceeded',
          userId: session.user.id,
        },
        'Auth session expired'
      );
      return next(new UnauthorizedException(ErrorMessage.SESSION_EXPIRED));
    }

    req.auth = session;
    setRequestContextUser(session.user.id);
    next();
  } catch (err) {
    next(err);
  }
}
