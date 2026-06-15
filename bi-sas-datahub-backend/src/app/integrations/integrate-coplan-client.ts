import { CoplanCliente } from '../@types/external-db/coplan-cliente';
import { clienteMaisDB } from '../database/cliente-mais-db';
import { internalDB } from '../database/internal-db';
import '@colors/colors';
import { CoplanClienteRepository } from '../repositories/implementations/coplan-cliente-repository';
import { IntegrationsRepository } from '../repositories/implementations/integrations-repository';

const coplanClientsRepository = new CoplanClienteRepository();
const integrationsRepository = new IntegrationsRepository();

async function integrateClients() {
  const integrationConfig = await integrationsRepository.getIntegrationConfig('COPLAN_CLIENTS_SYNC');
  const canRun = ((!integrationConfig?.isRunning) && integrationConfig?.isActive);

  if (!canRun) {
    console.log('[COPLAN_CLIENTS_SYNC]: A integração já está rodando ou foi desativada.'.red);
    return;
  }

  await integrationsRepository.changeIntegrationRunningStatus('COPLAN_CLIENTS_SYNC', true);
  const startTime = new Date().toISOString();

  try {
    let successQuantity = 0;
    let failQuantity = 0;

    console.log('[COPLAN_CLIENTS_SYNC] Iniciando sincronização de clientes...\n'.brightGreen);

    const clients = await clienteMaisDB.table('atendimento.coplan_cliente')
      .catch(err => {
        throw new Error(`Erro ao buscar registros de integração...\n ${err}`);
      }) as Array<CoplanCliente>;

    for (const client of clients) {
      try {
        const createClient = await coplanClientsRepository.create(client);

        console.log(`[COPLAN_CLIENTS_SYNC] Registro integrado com sucesso... ID: ${createClient?.id}.`.green);
        successQuantity++;

      } catch (err: any) {
        console.log(`[COPLAN_CLIENTS_SYNC] Erro ao integrar cliente... ID: ${client.coplan_cliente_id}.`.red);
        await integrationsRepository.saveErrorLog({registerID: client.coplan_cliente_id, process: 'COPLAN_CLIENTS_SYNC', message: err.message});
        failQuantity++;
        continue;
      }
    }

    const integrationLog = await internalDB.integrationLog.create({
      data: {
        successQuantity,
        failQuantity,
        startTime: startTime,
        process: 'COPLAN_CLIENTS_SYNC',
        status: 'SUCCESS'
      }
    }).catch(err => {
      console.log(`[COPLAN_CLIENTS_SYNC]: Erro ao inserir log de integração...\n ${err}`.red);
    });

    console.log(`\n[COPLAN_CLIENTS_SYNC]: Integração de clientes finalizada! Sucesso: ${integrationLog?.successQuantity} Erros: ${integrationLog?.failQuantity}`.green);
    await integrationsRepository.updateLastRunDate('COPLAN_CLIENTS_SYNC');

  } catch (err: any) {
    await internalDB.integrationLog.create({
      data: {
        successQuantity: 0,
        failQuantity: 0,
        startTime: startTime,
        process: 'COPLAN_CLIENTS_SYNC',
        status: 'ERROR',
        errorMessage: err.message
      }
    });

    console.log(`[COPLAN_CLIENTS_SYNC]: ${err}`);

  } finally {
    await integrationsRepository.changeIntegrationRunningStatus('COPLAN_CLIENTS_SYNC', false);
  }
}

export {integrateClients};
