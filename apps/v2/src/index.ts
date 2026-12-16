import 'dotenv/config';
import './telemetry.js';
import http from 'http';
import bodyParser from 'body-parser';
import cors from 'cors';
import finalhandler from 'finalhandler';
import helmet from 'helmet';
import Router from 'router';

import { setAuthLogger } from '@repo/auth-v2';
import { setRedisLogger } from '@repo/redis';
import { env } from './config/env.js';
import { ContentType, HttpHeader } from './constants/index.js';
import { corsOptions } from './cors.js';
import { registerGracefulShutdown } from './lifecycle/shutdown.js';
import {
  HandleHttpException,
  ParseQueryStringMiddleware,
  PostgresErrorHandler,
  ZodErrorHandler,
  errorHandlerMiddleware,
  httpLogger,
  logger,
  notFoundMiddleware,
  requestIdMiddleware,
} from './middlewares/index.js';
import { healthRouter } from './routes/health-router.js';
import { apiRouter } from './routes/index.js';

// attach Pino logger to shared workspace packages
setRedisLogger(logger.child({ module: 'redis' }));
setAuthLogger(logger.child({ module: 'auth' }));

// initialise base router
const baseRouter = Router();

// security headers
baseRouter.use(helmet());

// enable cors
baseRouter.use(cors(corsOptions));

// pino http logging
baseRouter.use(httpLogger);

baseRouter.use(requestIdMiddleware);

// parse request body
baseRouter.use(bodyParser.json({ limit: '10kb' }));
baseRouter.use(bodyParser.urlencoded({ extended: true, limit: '10kb' }));

// parse query string
baseRouter.use(ParseQueryStringMiddleware);

// routes
baseRouter.use(healthRouter);
baseRouter.use('/api/v2', apiRouter);

// handle zod validation errors
baseRouter.use(ZodErrorHandler);

// handle postgres database errors
baseRouter.use(PostgresErrorHandler);

// handle all http exceptions
baseRouter.use(HandleHttpException);

// handle unhandled internal server errors
baseRouter.use(errorHandlerMiddleware);

// 404 not found handler
baseRouter.use(notFoundMiddleware);

// create HTTP Server
const server = http.createServer((req, res) => {
  // set default content type for all routes
  res.setHeader(HttpHeader.CONTENT_TYPE, ContentType.JSON);

  // pass handler to baseRouter
  baseRouter(req, res, finalhandler(req, res));
});

// start server
server.listen(env.PORT, env.HOST, () => {
  logger.info(`Turbo-Doc API V2 listening on http://${env.HOST}:${env.PORT}`);
});

// graceful shutdown handling
registerGracefulShutdown(server);

export { baseRouter, server };
