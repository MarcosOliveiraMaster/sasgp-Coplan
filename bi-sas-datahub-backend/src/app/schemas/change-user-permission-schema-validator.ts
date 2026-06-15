import { z } from 'zod';

const changeUserPermissionSchemaValidator = z.object({
  permission: z.string({
    required_error: 'O campo de permissão é obrigatório!',
    invalid_type_error: 'O campo de permissão deve ser uma string.',
  })
});

export { changeUserPermissionSchemaValidator };
