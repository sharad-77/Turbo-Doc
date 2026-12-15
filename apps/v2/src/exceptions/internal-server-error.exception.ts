import { HttpException } from './http.exception.js';
import { createHttpExceptionBody } from '../utils/index.js';
import { ErrorMessage, HttpStatus } from '../constants/index.js';

/**
 * Use to give internal server error response on user request
 * @export
 * @class InternalServerErrorException
 * @extends {HttpException}
 */
export class InternalServerErrorException extends HttpException {
  constructor(message?: string | object, error: string = ErrorMessage.INTERNAL_SERVER_ERROR) {
    super(
      createHttpExceptionBody(message ?? error, error, HttpStatus.INTERNAL_SERVER_ERROR),
      HttpStatus.INTERNAL_SERVER_ERROR
    );
  }
}
