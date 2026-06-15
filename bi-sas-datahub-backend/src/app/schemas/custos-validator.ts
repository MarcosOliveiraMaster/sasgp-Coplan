import { CustoCategoria, CustoTipo } from '@prisma/client';
import {z} from 'zod';

function getRequiredError(field: string): string {
  return `O campo ${field} é obrigatório`;
}

const mesvalidator = z.string({
  required_error: getRequiredError('mes')
}).regex(/^\d\d\/\d\d\d\d$/, {message: 'Mês inválido. Formato esperado: mes/ano'});

const tipoValidator = z.nativeEnum(CustoTipo, {
  invalid_type_error: 'Esse tipo não existe. Por favor insira "VIAGEM", "FOLHA" OU "DEMAIS"',
  required_error: getRequiredError('tipo')
});

const categoriaValidator = z.nativeEnum(CustoCategoria, {
  invalid_type_error: 'Essa categoria não existe. Por favor, insira uma das seguintes opções: "PREVISTO" ou "REALIZADO"',
  required_error: getRequiredError('categoria')
});

const valorValidator = z.number({
  invalid_type_error: 'Insida um valor númerico no campo de valor. ex: 100.5',
  required_error: getRequiredError('valor')
});

const idValidator = z.number({
  invalid_type_error: 'Insira um número interiro no campo id',
  required_error: getRequiredError('id')
}).int({message: 'Insira um número interiro no campo id'});

const createCustosValidator = z.array(
  z.object({
    mes: mesvalidator,
    tipo: tipoValidator,
    categoria: categoriaValidator,
    valor: valorValidator
  })
);

const getCustosValidator = z.object({
  mes: mesvalidator.optional(),
  tipo: tipoValidator.optional(),
  categoria: categoriaValidator.optional(),
  valor: z.coerce.number({
    invalid_type_error: 'Insida um valor númerico no campo de valor. ex: 100.5',
    required_error: getRequiredError('valor')
  }).optional()
});

const updateCustoValidator = z.object({
  id: z.number({
    invalid_type_error: 'Insira um número interiro no campo id',
    required_error: getRequiredError('id')
  }).int({message: 'Insira um número interiro no campo id'}),
  mes: mesvalidator.optional(),
  tipo: tipoValidator.optional(),
  categoria: categoriaValidator.optional(),
  valor: valorValidator.optional()
});

const idQueryValidator = z.coerce.number({
  invalid_type_error: 'Insira um número interiro no campo id',
  required_error: getRequiredError('id')
}).int({message: 'Insira um número interiro no campo id'});

const categoryQueryValidator = categoriaValidator.optional();

export {createCustosValidator, getCustosValidator, updateCustoValidator, idQueryValidator, categoryQueryValidator};