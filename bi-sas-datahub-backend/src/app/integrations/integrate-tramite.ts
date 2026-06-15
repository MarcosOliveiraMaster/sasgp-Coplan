/* eslint-disable @typescript-eslint/no-explicit-any */

import { ClienteMaisTramite } from '../@types/external-db/tramite';
import { clienteMaisDB } from '../database/cliente-mais-db';
import { internalDB } from '../database/internal-db';
import { IntegrationsRepository } from '../repositories/implementations/integrations-repository';
import { TramiteRepository } from '../repositories/implementations/tramites-repository';
import '@colors/colors';

const tramiteRepository = new TramiteRepository();
const integrationsRepository = new IntegrationsRepository();

async function integrateTramites() {
  const integrationConfig = await integrationsRepository.getIntegrationConfig('TRAMITE_SYNC');
  const canRun = ((!integrationConfig?.isRunning) && integrationConfig?.isActive);
  const lastRunDate = integrationConfig!.lastRunDate.toISOString();

  if (!canRun) {
    console.log('[TRAMITE_SYNC]: A integração já está rodando ou foi desativada'.red);
    return;
  }

  await integrationsRepository.changeIntegrationRunningStatus('TRAMITE_SYNC', true);

  const startTime = new Date().toISOString();
  let successQuantity = 0, failQuantity = 0;

  try {
    const tramitesResult = await clienteMaisDB.table('atendimento.atendimento_online_tramite')
      .whereRaw(`atendimento.atendimento_online_tramite.atdo_tramite_inc_em >= to_timestamp('${lastRunDate.replace('T', ' ')}', 'yyyy-mm-dd hh24:mi:ss')`)
      .catch(err => {
        throw new Error(`Erro ao buscar registros de integração... \n${err.message}`);
      });
    const tramites: ClienteMaisTramite[] = tramitesResult;

    for (const tramite of tramites) {
      try {
        const createdTramite = await tramiteRepository.create(tramite);
        console.log(`[TRAMITE_SYNC] Registro integrado com sucesso... ID: ${createdTramite.id}`.green);
        successQuantity++;
      } catch (err: any) {
        console.log(`[TRAMITE_SYNC] Erro ao integrar tramite... ID: ${tramite.atdo_tramite_id}\n${err.message}`);
        await integrationsRepository.saveErrorLog({ registerID: tramite.atdo_tramite_id, process: 'TRAMITE_SYNC', message: err.message });
        failQuantity++;
        continue;
      }
    }

    await internalDB.integrationLog.create({
      data: {
        successQuantity,
        failQuantity,
        startTime,
        process: 'TRAMITE_SYNC',
        status: 'SUCCESS'
      }
    }).catch(err => {
      console.log(`[TRAMITE_SYNC] Erro ao inserir log de integração...\n${err.message}`.red);
    });

    console.log(`[TRAMITE_SYNC] Integração de tramites finalizada! Sucessos: ${successQuantity} Erros: ${failQuantity}`.green);
    await integrationsRepository.updateLastRunDate('TRAMITE_SYNC');

  } catch (err: any) {

    await internalDB.integrationLog.create({
      data: {
        successQuantity: 0,
        failQuantity: 0,
        startTime,
        process: 'TRAMITE_SYNC',
        status: 'ERROR',
        errorMessage: err.message
      }
    });

    console.log(`[TRAMITE_SYNC] Houve um erro: ${err.message}`.red);
  } finally {
    await integrationsRepository.changeIntegrationRunningStatus('TRAMITE_SYNC', false);
  }
}

export { integrateTramites };
