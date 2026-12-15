import { betterAuth } from 'better-auth';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { pool } from '@repo/database-v2';
import { client } from '@repo/redis';
import { redisStorage } from '@better-auth/redis-storage';
import { sendVerificationEmail, sendPasswordResetEmail, setEmailLogger } from '@repo/email';

export interface AuthLogger {
  info: (obj: Record<string, unknown>, msg?: string) => void;
  warn: (obj: Record<string, unknown>, msg?: string) => void;
  error: (obj: Record<string, unknown>, msg?: string) => void;
}

const serializeErr = (err: unknown) =>
  err instanceof Error ? { name: err.name, message: err.message } : err;

const writeFallbackLog = (
  level: 'info' | 'warn' | 'error',
  obj: Record<string, unknown>,
  msg?: string
) => {
  const payload = {
    level,
    module: 'auth',
    msg,
    ...obj,
    ...(obj.err !== undefined ? { err: serializeErr(obj.err) } : {}),
  };
  const stream = level === 'info' ? process.stdout : process.stderr;
  stream.write(`${JSON.stringify(payload)}\n`);
};

let authLogger: AuthLogger = {
  info: (obj, msg) => writeFallbackLog('info', obj, msg),
  warn: (obj, msg) => writeFallbackLog('warn', obj, msg),
  error: (obj, msg) => writeFallbackLog('error', obj, msg),
};

export function setAuthLogger(logger: AuthLogger): void {
  authLogger = logger;
  setEmailLogger(logger);
}

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const scrubEmails = (value: string) => value.replace(EMAIL_REGEX, '[REDACTED_EMAIL]');

const AUTH_EVENT_BY_PATH: Record<string, string> = {
  '/sign-up/email': 'auth.signup',
  '/sign-in/email': 'auth.signin',
  '/sign-out': 'auth.signout',
  '/request-password-reset': 'auth.password_reset.requested',
  '/forget-password': 'auth.password_reset.requested',
  '/reset-password': 'auth.password_reset.completed',
  '/change-password': 'auth.password.changed',
  '/send-verification-email': 'auth.verification.sent',
  '/verify-email': 'auth.verification.completed',
  '/callback/:id': 'auth.oauth.callback',
};

const isProduction = process.env.NODE_ENV === 'production';
const cookieDomain = process.env.COOKIE_DOMAIN || (isProduction ? 'sharad.fun' : undefined);

export const auth = betterAuth({
  appName: 'Turbo-Doc',
  baseURL: process.env.API_URL,
  basePath: '/api/v2/auth',
  secret: process.env.BETTER_AUTH_SECRET,
  logger: {
    level: isProduction ? 'warn' : 'info',
    log: (level, message) => {
      const safeMessage = scrubEmails(message);
      if (level === 'error') {
        authLogger.error({ source: 'better-auth' }, safeMessage);
      } else if (level === 'warn') {
        authLogger.warn({ source: 'better-auth' }, safeMessage);
      } else if (!isProduction) {
        authLogger.info({ source: 'better-auth' }, safeMessage);
      }
    },
  },
  hooks: {
    after: createAuthMiddleware(async ctx => {
      const event = AUTH_EVENT_BY_PATH[ctx.path];
      if (!event) return;

      const returned = ctx.context.returned;
      if (returned instanceof APIError) {
        const reason =
          typeof returned.body?.code === 'string'
            ? returned.body.code
            : `http_${returned.statusCode}`;
        authLogger.warn(
          {
            event,
            outcome: 'failure',
            reason,
            statusCode: returned.statusCode,
          },
          `[AuthEvent] ${event} failed`
        );
        return;
      }

      const returnedObj =
        returned && typeof returned === 'object'
          ? (returned as { user?: { id?: string } })
          : undefined;
      const userId =
        ctx.context.newSession?.user?.id ?? returnedObj?.user?.id ?? ctx.context.session?.user?.id;

      authLogger.info(
        {
          event,
          outcome: 'success',
          ...(userId ? { userId } : {}),
        },
        `[AuthEvent] ${event} succeeded`
      );
    }),
  },
  trustedOrigins: [
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.API_URL,
    ...(cookieDomain
      ? [
          `https://${cookieDomain.replace(/^\./, '')}`,
          `https://*.${cookieDomain.replace(/^\./, '')}`,
        ]
      : []),
  ].filter(Boolean) as string[],
  database: pool,
  secondaryStorage: redisStorage({
    client,
    keyPrefix: 'auth:',
  }),
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    storeSessionInDatabase: true,
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
      strategy: 'jwe',
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => {
      void sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        url,
      }).catch(err => {
        authLogger.error({ err }, '[Auth:sendResetPasswordError]');
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      void sendVerificationEmail({
        to: user.email,
        name: user.name,
        url,
      }).catch(err => {
        authLogger.error({ err }, '[Auth:sendVerificationEmailError]');
      });
    },
  },
  socialProviders: {
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {}),
    ...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
      ? {
          github: {
            clientId: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
          },
        }
      : {}),
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ['google', 'github'],
    },
  },
  user: {
    additionalFields: {
      phoneNumber: {
        type: 'string',
        required: false,
        input: true,
      },
      phoneNumberVerified: {
        type: 'boolean',
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  advanced: {
    useSecureCookies: isProduction,
    crossSubDomainCookies: {
      enabled: Boolean(cookieDomain),
      domain: cookieDomain ? cookieDomain.replace(/^\./, '') : undefined,
    },
    cookieOptions: {
      sameSite: 'lax',
      secure: isProduction,
      httpOnly: true,
    },
  },
});

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;
export { toNodeHandler, fromNodeHeaders } from 'better-auth/node';
