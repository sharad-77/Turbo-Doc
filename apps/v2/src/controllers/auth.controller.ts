import { auth, toNodeHandler } from '@repo/auth-v2';
import { ServerResponse } from 'http';
import { ErrorMessage, HttpHeader, HttpStatus, ResponseMessage } from '../constants/index.js';
import { UnauthorizedException } from '../exceptions/index.js';
import { ExtendedRequest } from '../interfaces/index.js';
import { sendSuccessResponse } from '../utils/index.js';

const nodeHandler = toNodeHandler(auth);

export const authController = {
  authHandler(req: ExtendedRequest, res: ServerResponse) {
    if (!req.headers.origin && req.headers.host) {
      const protocol = req.headers[HttpHeader.FORWARDED_PROTO] || 'http';
      req.headers.origin = `${protocol}://${req.headers.host}`;
    }
    return nodeHandler(req, res);
  },

  authMe(req: ExtendedRequest, res: ServerResponse) {
    const session = req.auth;
    if (!session) {
      throw new UnauthorizedException(ErrorMessage.AUTHENTICATION_REQUIRED);
    }

    sendSuccessResponse(
      res,
      {
        data: {
          user: session.user,
          session: {
            id: session.session.id,
            expiresAt: session.session.expiresAt,
            createdAt: session.session.createdAt,
          },
        },
        message: ResponseMessage.RECORD_FOUND,
      },
      HttpStatus.OK
    );
  },
};
