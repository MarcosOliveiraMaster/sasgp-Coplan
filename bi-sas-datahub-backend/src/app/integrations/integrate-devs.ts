/* eslint-disable @typescript-eslint/no-explicit-any */

import { DevsCoplan } from '../@types/external-db/devs-coplan';
import { clienteMaisDB } from '../database/cliente-mais-db';
import { internalDB } from '../database/internal-db';
import '@colors/colors';
import { DevsRepository } from '../repositories/implementations/devs-repository';
import { IntegrationsRepository } from '../repositories/implementations/integrations-repository';

async function integrateDevs() {
  const devsRepository = new DevsRepository();
  const integrationsRepository = new IntegrationsRepository();

  const integrationConfig = await integrationsRepository.getIntegrationConfig('DEVS_SYNC');
  const canRun = ((!integrationConfig?.isRunning) && integrationConfig?.isActive) ?? false;

  if (!canRun) {
    console.log('[DEVS_SYNC]: A integração já está rodando ou foi desativada.'.red);
    return;
  }

  await integrationsRepository.changeIntegrationRunningStatus('DEVS_SYNC', true);
  const startTime = new Date().toISOString();

  try {
    let successQuantity = 0;
    let failQuantity = 0;

    const devs = await clienteMaisDB.table('atendimento.usuario_atendimento')
      .innerJoin('central.usuario', 'central.usuario.usuario_id', 'atendimento.usuario_atendimento.usuario_id')
      .innerJoin('central.pessoa', 'central.pessoa.pessoa_id', 'central.usuario.pessoa_id')
      .where('atendimento.usuario_atendimento.usuario_atend_tipo', 4)
      .catch(err => {
        throw new Error(` Erro ao buscar registros de integração...\n ${err}`);
      }) as Array<DevsCoplan>;

    for (const dev of devs) {
      try {
        const createdDev = await devsRepository.create(dev);

        console.log(`[DEVS_SYNC] Registro integrado com sucesso... ID: ${createdDev?.pessoaID}.`.green);
        successQuantity++;

      } catch (err: any) {
        console.log(`[DEVS_SYNC] Erro ao integrar desenvolvedor... ID: ${dev.pessoa_id}.`.red);
        await integrationsRepository.saveErrorLog({registerID: dev.pessoa_id, process: 'DEVS_SYNC', message: err.message});
        failQuantity++;
        continue;
      }
    }

    const integrationLog = await internalDB.integrationLog.create({
      data: {
        successQuantity,
        failQuantity,
        startTime: startTime,
        process: 'DEVS_SYNC',
        status: 'SUCCESS'
      }
    }).catch(err => {
      console.log(`[DEVS_SYNC]: Erro ao inserir log de integração...\n ${err}`.red);
    });

    console.log(`\n[DEVS_SYNC]: Integração de desenvolvedores finalizada! Sucesso: ${integrationLog?.successQuantity} Erros: ${integrationLog?.failQuantity}`.green);
    await integrationsRepository.updateLastRunDate('DEVS_SYNC');

  } catch (err: any) {
    await internalDB.integrationLog.create({
      data: {
        successQuantity: 0,
        failQuantity: 0,
        startTime: startTime,
        process: 'DEVS_SYNC',
        status: 'ERROR',
        errorMessage: err.message
      }
    });

    console.log(`[DEVS_SYNC]: ${err}`);


  } finally {
    await integrationsRepository.changeIntegrationRunningStatus('DEVS_SYNC', false);
  }
}

export {integrateDevs};
