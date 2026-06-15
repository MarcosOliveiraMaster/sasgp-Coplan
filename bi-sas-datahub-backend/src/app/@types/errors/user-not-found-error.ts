import { ApiError } from "./api-error";
import { internalErrosCode } from "./internal-errors-codes";

class UserNotFoundError extends ApiError {
  constructor(message: string) {
    super(message, 400, internalErrosCode.userNotFound);
  }
}

export {UserNotFoundError};