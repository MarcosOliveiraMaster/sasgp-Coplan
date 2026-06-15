/* eslint-disable @typescript-eslint/no-explicit-any */

import { ServicesPlanningType } from '../@types/external-db/services-planning';
import { clienteMaisDB } from '../database/cliente-mais-db';
import { internalDB } from '../database/internal-db';
import '@colors/colors';
import { ServicesInfoRepository } from '../repositories/implementations/services-info-repository';
import { IntegrationsRepository } from '../repositories/implementations/integrations-repository';

const servicesInfoRepository = new ServicesInfoRepository();
const integrationsRepository = new IntegrationsRepository();

async function integrateServicesPlanning() {
  const integrationConfig = await integrationsRepository.getIntegrationConfig('SERVICES_PLANNING_SYNC');
  const canRun = ((!integrationConfig?.isRunning) && integrationConfig?.isActive);
  const lastRunDate = integrationConfig!.lastRunDate.toISOString();


  if (!canRun) {
    console.log('[SERVICES_PLANNING_SYNC]: A integração já está rodando ou foi desativada'.red);
    return;
  }

  await integrationsRepository.changeIntegrationRunningStatus('SERVICES_PLANNING_SYNC', true);
  const startTime = new Date().toISOString();

  try {
    let successQuantity = 0;
    let failQuantity = 0;

    const records = await clienteMaisDB.table('atendimento.atendimento_online_planejar')
      .whereRaw(`atendimento.atendimento_online_planejar.atdo_plan_inc_em >= to_timestamp('${lastRunDate.replace('T', ' ')}', 'yyyy-mm-dd hh24:mi:ss')`)
      .catch(err => {
        throw new Error(`Erro ao buscar registros de integração...\n ${err}`);
      }) as Array<ServicesPlanningType>;

    for (const record of records) {
      try {
        const insertedPlanning = await servicesInfoRepository.insertServicePlanning(record);

        console.log(`[SERVICES_PLANNING_SYNC] Registro integrado com sucesso... ID: ${insertedPlanning?.id}.`.green);
        successQuantity++;

      } catch (err: any) {
        console.log(`[SERVICES_PLANNING_SYNC] Erro ao integrar registro... ID: ${record.atdo_plan_id}.`.red);
        await integrationsRepository.saveErrorLog({registerID: record.atdo_plan_id, process: 'SERVICES_PLANNING_SYNC', message: err.message});
        failQuantity++;
        continue;
      }
    }

    const integrationLog = await internalDB.integrationLog.create({
      data: {
        successQuantity,
        failQuantity,
        startTime: startTime,
        process: 'SERVICES_PLANNING_SYNC',
        status: 'SUCCESS'
      }
    }).catch(err => {
      console.log(`[SERVICES_PLANNING_SYNC]: Erro ao inserir log de integração...\n ${err}`.red);
    });

    console.log(`\n[SERVICES_PLANNING_SYNC]: Integração finalizada! Sucesso: ${integrationLog?.successQuantity} Erros: ${integrationLog?.failQuantity}`.green);
    await integrationsRepository.updateLastRunDate('SERVICES_PLANNING_SYNC');

  } catch (err: any) {
    await internalDB.integrationLog.create({
      data: {
        successQuantity: 0,
        failQuantity: 0,
        startTime: startTime,
        process: 'SERVICES_PLANNING_SYNC',
        status: 'ERROR',
        errorMessage: err.message
      }
    });

    console.log(`[SERVICES_PLANNING_SYNC]: ${err}`.red);

  } finally {
    await integrationsRepository.changeIntegrationRunningStatus('SERVICES_PLANNING_SYNC', false);
  }
}

export { integrateServicesPlanning };
