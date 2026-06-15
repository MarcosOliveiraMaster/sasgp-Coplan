import { CoplanClienteInfo } from '@prisma/client';
import { CoplanCliente } from '../../@types/external-db/coplan-cliente';

interface ICoplanClienteRepository {
  create(client: CoplanCliente): Promise<CoplanClienteInfo | null>
}

export { ICoplanClienteRepository };
