import { z } from 'zod';

const loginSchemaValidator = z.object({
  login: z.string({
    required_error: 'O campo de login é obrigatório!',
    invalid_type_error: 'O campo de login deve ser uma string!',
  }),

  password: z.string({
    required_error: 'O campo de senha é obrigatório!',
    invalid_type_error: 'O campo de senha dever ser uma string!'
  }),
});

export { loginSchemaValidator };
