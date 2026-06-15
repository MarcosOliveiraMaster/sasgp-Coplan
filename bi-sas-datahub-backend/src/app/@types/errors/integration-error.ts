import { ApiError } from './api-error';

class IntegrationError extends ApiError {
  constructor(message: string) {
    super(message, 500, 2001);
  }
}

export { IntegrationError };
