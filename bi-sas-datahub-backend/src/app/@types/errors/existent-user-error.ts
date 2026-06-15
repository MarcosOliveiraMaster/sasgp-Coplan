import { ApiError } from "./api-error";
import { internalErrosCode } from "./internal-errors-codes";

class ExistentUserError extends ApiError {
  constructor(message: string) {
    super(message, 400, internalErrosCode.userAlreadyExists);
  }
}

export {ExistentUserError};