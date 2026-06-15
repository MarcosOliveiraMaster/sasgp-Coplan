import { CoplanClienteInfo } from '@prisma/client';
import { CoplanCliente } from '../../@types/external-db/coplan-cliente';
import { ICoplanClienteRepository } from '../interfaces/i-coplan-cliente-repository';
import { internalDB } from '../../database/internal-db';

class CoplanClienteRepository implements ICoplanClienteRepository {
  async create(client: CoplanCliente): Promise<CoplanClienteInfo | null> {
    const createdClient = await internalDB.coplanClienteInfo.upsert({
      where: { id: client.coplan_cliente_id },

      create: {
        id: client.coplan_cliente_id,
        nomeCliente: client.coplan_cliente_nome,
        siglaCliente: client.coplan_cliente_sigla,
      },

      update: {
        nomeCliente: client.coplan_cliente_nome,
        siglaCliente: client.coplan_cliente_sigla,
      },
    });

    return createdClient;
  }
}

export { CoplanClienteRepository };
