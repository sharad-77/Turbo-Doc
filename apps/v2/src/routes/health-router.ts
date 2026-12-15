import { ServerResponse } from 'http';
import Router from 'router';
import { ResponseMessage } from '../constants/index.js';
import { ExtendedRequest } from '../interfaces/index.js';
import { sendSuccessResponse } from '../utils/index.js';

const healthRouter = Router();

healthRouter.get('/health', (_req: ExtendedRequest, res: ServerResponse) => {
  sendSuccessResponse(res, {
    data: { status: 'ok', uptime: process.uptime() },
    message: ResponseMessage.HEALTH_CHECK_OK,
  });
});

export { healthRouter };
