# Turbo-Doc V2 Backend Rules, Folder Structure & Code Style

## 1. Folder Structure (`apps/v2/src/`)

```text
apps/v2/src/
  index.ts                                  # API entrypoint (dotenv, telemetry, logger wiring, baseRouter, server.listen, graceful shutdown)
  telemetry.ts                              # Bounded OpenTelemetry SDK & OTLP trace/metric setup
  cors.ts                                   # CORS configuration options
  config/
    env.ts                                  # Zod environment schema and validation
  constants/
    index.ts                                # Barrel export for all constants
    apiUrl.ts                               # Auth & API route path constants (API_URLS)
    error-message.constant.ts               # Centralized error messages (ErrorMessage)
    headers.constant.ts                     # Centralized HTTP headers & content types (HttpHeader, ContentType)
    http-status.constant.ts                 # HTTP status codes enum (HttpStatus)
    httpStatus.ts                           # Re-export alias for HttpStatus
    message.ts                              # Centralized success response messages (ResponseMessage)
  controllers/
    index.ts
    auth.controller.ts                      # HTTP adapter handlers (plain object/functions)
    health.controller.ts                    # /health, /health/live, and bounded /health/ready handlers
  db/
    queries/                                # SQL schema / DDL files
  exceptions/
    index.ts
    http.exception.ts                       # Base HttpException + typed HTTP exception classes
  interfaces/
    index.ts
    router.d.ts
    server.interface.ts                     # ExtendedRequest, ExtendedResponse, NextFunctionInterface
  lifecycle/
    shutdown.ts                             # Graceful HTTP/pg/Redis shutdown + signal handlers
  middlewares/
    index.ts
    auth.middleware.ts
    error-handler.middleware.ts
    http-exception.middleware.ts
    logger.ts                               # Pino logger, pino-http, flushLoggerAndExit
    not-found.middleware.ts
    parse-query-string.middleware.ts
    postgres-error-handler.middleware.ts
    request-id.middleware.ts                # Sets x-request-id header & AsyncLocalStorage reqId context
    zod-error-handler.middleware.ts
    zod-validator.middleware.ts
  routes/
    index.ts                                # /api/v2 router
    auth-router.ts
    health-router.ts
  schemas/
    index.ts
    auth.schema.ts                          # Zod request schemas
  utils/
    index.ts
    http-exception-body.util.ts
    request-context.util.ts                 # AsyncLocalStorage request context & sanitizeUrlPath
    server-responses.util.ts
```

## 2. Centralized Constants Rule (No Inline Repeats)

- **Error messages:** Keep **all** HTTP, validation, auth, and database error messages in [error-message.constant.ts](./src/constants/error-message.constant.ts) (`ErrorMessage`), imported via `../constants/index.js`. Do not repeat raw error message strings inline across exceptions, schemas, middlewares, controllers, or services.
- **Success messages:** Keep success messages in [message.ts](./src/constants/message.ts) (`ResponseMessage`).
- **HTTP headers & content types:** Keep **all** HTTP header names and media/content-type values in [headers.constant.ts](./src/constants/headers.constant.ts) (`HttpHeader`, `ContentType`), imported via `../constants/index.js`. Use `HttpHeader.*` for `req.headers[...]`, `res.setHeader(...)`, and Pino redaction paths instead of repeating header strings.
- **HTTP status codes & route paths:** Always use `HttpStatus` and `API_URLS` from `../constants/index.js`.

## 3. Code Style & Safety Rules

- **ESM & TypeScript (`NodeNext`):** Every relative TypeScript import inside `apps/v2/src/` and shared `@repo/*` packages must end with `.js` (e.g., `from '../constants/index.js'`).
- **Formatting & lint:** All files must use LF line endings (`endOfLine: 'lf'`), single quotes, and pass `pnpm --filter @turbo-doc/api-v2 run check` (`prettier --check .`, `eslint . --max-warnings 0`, `tsc --noEmit`).
- **Controllers:** Export plain object handlers (`export const authController = { ... }`) or bound functions instead of unbound class methods so passing callbacks to `router` never loses `this`.
- **Logging & privacy:**
  - Never use `console.*` in `apps/v2` or shared auth/email/Redis packages (`@repo/redis`, `@repo/email`, `@repo/auth-v2`). Route package logs through Pino (`setRedisLogger`, `setAuthLogger`).
  - Strip query strings with `sanitizeUrlPath(req.url)` before logging URLs, and never log `cookie`, `set-cookie`, `authorization`, raw `email`, OTPs, or session tokens.
  - Record auth audit events with coarse outcomes/reasons and optional `userId` only—never raw emails or tokens.
  - Propagate `reqId`, `userId`, and trusted `ip` (via `TRUST_PROXY`) through `AsyncLocalStorage` (`runWithRequestContext` / `getRequestContext` / `getClientIp`), and flush Pino (`flushLoggerAndExit`) before `process.exit`.
  - Never expose raw database errors, `err.detail`, or stack traces in `NODE_ENV=production` HTTP responses.
