import { CorsOptions } from 'cors';
import { env } from './config/env.js';

const cookieDomain =
  env.COOKIE_DOMAIN || (env.NODE_ENV === 'production' ? 'sharad.fun' : undefined);

const allowedOrigins = [
  env.NEXT_PUBLIC_APP_URL,
  env.API_URL,
  ...(cookieDomain
    ? [
        `https://${cookieDomain.replace(/^\./, '')}`,
        `https://turbodoc.${cookieDomain.replace(/^\./, '')}`,
      ]
    : []),
].filter(Boolean) as string[];

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (
      allowedOrigins.includes(origin) ||
      (cookieDomain &&
        (origin.endsWith(`.${cookieDomain.replace(/^\./, '')}`) ||
          origin === `https://${cookieDomain.replace(/^\./, '')}`))
    ) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true,
};
