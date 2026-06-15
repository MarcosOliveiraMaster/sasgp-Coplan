import {z} from 'zod';
import { CPF, CNPJ } from '@julioakira/cpf-cnpj-utils';

const cpfValidator = z.string().refine((val) => CPF.Validate(val) || CNPJ.Validate(val));

const typeValidator = z.enum(['sync', 'new']);

const integrateUserValidator = z.object({
  cpf: cpfValidator
});

const newUserValidator = z.object({
  cpf: cpfValidator,
  email: z.string(),
  nome: z.string(),
  senha: z.string(),
  cargo: z.enum(['D','SA', 'SM', 'PM', 'FM'])
});

export {typeValidator, integrateUserValidator, newUserValidator};