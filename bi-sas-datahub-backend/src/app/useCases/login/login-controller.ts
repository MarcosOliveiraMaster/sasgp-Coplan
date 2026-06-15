import { Request, Response } from 'express';
import { LoginUseCase } from './login-use-case';
import { loginSchemaValidator } from '../../schemas/login-schema-validator';
import { LoginDTO } from './login-dto';
import { SchemaValidationError } from '../../@types/errors/schema-validation-error';

class LoginController {
  constructor(
    private loginUseCase: LoginUseCase,
  ) {}

  async handler(req: Request, res: Response): Promise<Response> {
    const payload = await loginSchemaValidator.parseAsync(req.body).catch( err => {
      throw new SchemaValidationError(err.errors[0].message);
    } );

    const token = await this.loginUseCase.execute(payload as LoginDTO);

    return res.status(200).json(token);
  }
}

export { LoginController };
