import { z } from 'zod';

const servicesQuantityByEmployeeByYearValidator = z.object({
  year: z.string({
    required_error: 'O campo year é obrigatório!',
    invalid_type_error: 'O campo year deve ser uma string!',
  })
});

export { servicesQuantityByEmployeeByYearValidator };
