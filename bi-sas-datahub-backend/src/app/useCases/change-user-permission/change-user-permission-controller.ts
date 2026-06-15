import { Request, Response } from 'express';
import { ChangeUserPermissionUseCase } from './change-user-permission-use-case';
import { changeUserPermissionSchemaValidator } from '../../schemas/change-user-permission-schema-validator';
import { SchemaValidationError } from '../../@types/errors/schema-validation-error';

class ChangeUserPermissionController {
  constructor(
    private changeUserPermissionUseCase: ChangeUserPermissionUseCase,
  ) {}

  async handler(req: Request, res: Response): Promise<Response> {
    const personID = Number(req.params.personID);

    const payload = await changeUserPermissionSchemaValidator.parseAsync(req.body).catch( err => {
      throw new SchemaValidationError(err.errors[0].message);
    } );

    await this.changeUserPermissionUseCase.execute({ personID, permission: payload.permission });

    return res.status(200).json({ message: 'Usuário alterado com sucesso!' });
  }
}

export { ChangeUserPermissionController };
