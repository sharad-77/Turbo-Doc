export const ErrorMessage = {
  // Generic HTTP errors
  BAD_REQUEST: 'Bad Request',
  UNAUTHORIZED: 'Unauthorized',
  FORBIDDEN: 'Forbidden',
  NOT_FOUND: 'Not Found',
  NOT_MODIFIED: 'Not Modified',
  CONFLICT: 'Conflict',
  ENTITY_TOO_LARGE: 'Entity Too Large',
  INTERNAL_SERVER_ERROR: 'Internal Server Error',
  HTTP_EXCEPTION: 'Http Exception',
  ROUTE_NOT_FOUND: 'Route Not Found',
  VALIDATION_FAILED: 'Validation failed',

  // Authentication & session
  AUTHENTICATION_REQUIRED: 'Authentication required',
  SESSION_EXPIRED: 'Session expired. Please log in again.',

  // Database errors
  DB_DUPLICATE_RECORD: 'A record with this information already exists',
  DB_FOREIGN_KEY_VIOLATION: 'Referenced record does not exist',
  DB_REQUIRED_FIELD_MISSING: 'A required field is missing',
  DB_CHECK_CONSTRAINT_FAILED: 'Check constraint failed with invalid value',
  DB_INVALID_FORMAT: 'Invalid data format or type syntax provided',
  DB_GENERIC_ERROR: 'A database error occurred during request processing',

  // Validation messages
  INVALID_EMAIL: 'Invalid email address',
  INVALID_REDIRECT_URL: 'Invalid redirect URL',
  PASSWORD_MIN_LENGTH: 'Password must be at least 8 characters long',
  PASSWORD_REQUIRED: 'Password is required',
  NEW_PASSWORD_MIN_LENGTH: 'New password must be at least 8 characters long',
  CURRENT_PASSWORD_REQUIRED: 'Current password is required',
  NAME_MIN_LENGTH: 'Name must be at least 2 characters long',
  RESET_TOKEN_REQUIRED: 'Reset token is required',
  VERIFICATION_TOKEN_REQUIRED: 'Verification token is required',

  // Services messages
  SERVICE_UNAVAILABLE: 'Service unavailable',
} as const;
