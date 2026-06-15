import { Request, Response } from 'express';
import { NewUserUseCase } from './new-user-use-case';
import { integrateUserValidator, newUserValidator, typeValidator } from '../../schemas/new-user-validator';
import { SchemaValidationError } from '../../@types/errors/schema-validation-error';

class NewUserController {
  constructor(
    private newUserUseCase: NewUserUseCase
  ) {}

  async handler(req: Request, res: Response) {
    const type = await typeValidator.parseAsync(req.query.type).catch(e => {
      throw new SchemaValidationError(e.errors[0].message);
    });
    if (type == 'sync') {
      const data = await integrateUserValidator.parseAsync(req.body).catch(e => {
        throw new SchemaValidationError(e.errors[0].message);
      });
      await this.newUserUseCase.integrateUser(data);
      return res.sendStatus(200);
    } else if (type == 'new') {
      const data = await newUserValidator.parseAsync(req.body).catch(e => {
        throw new SchemaValidationError(e.errors[0].message);
      });
      await this.newUserUseCase.createUser(data);
      return res.sendStatus(200);
    }
  }
}

export {NewUserController};
