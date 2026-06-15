import { z } from 'zod';

const devOsDetailsSchemaValidator = z.object({
  devID: z.number({
    required_error: 'O ID do dev precisa ser informado!',
    invalid_type_error: 'O ID do dev precisa ser um número!'
  }).transform( param => Number(param) )
});

export { devOsDetailsSchemaValidator };
