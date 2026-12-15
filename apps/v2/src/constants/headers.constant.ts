export const HttpHeader = {
  AUTHORIZATION: 'authorization',
  CONTENT_TYPE: 'content-type',
  COOKIE: 'cookie',
  SET_COOKIE: 'set-cookie',
  REQUEST_ID: 'x-request-id',
  API_KEY: 'x-api-key',
  FORWARDED_PROTO: 'x-forwarded-proto',
  FORWARDED_FOR: 'x-forwarded-for',
  REAL_IP: 'x-real-ip',
} as const;

export const ContentType = {
  JSON: 'application/json',
} as const;
