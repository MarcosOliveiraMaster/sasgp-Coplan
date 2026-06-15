/* eslint-disable @typescript-eslint/no-explicit-any */

import { ClienteMaisServices } from '../@types/external-db/cliente-mais-services';
import { clienteMaisDB } from '../database/cliente-mais-db';
import { internalDB } from '../database/internal-db';
import { IntegrationsRepository } from '../repositories/implementations/integrations-repository';
import { ServicesInfoRepository } from '../repositories/implementations/services-info-repository';
import '@colors/colors';

const servicesRepository = new ServicesInfoRepository();
const integrationsRepository = new IntegrationsRepository();

async function getServicesToIntegrate(startDate: string): Promise<number[]> {
  const rawQuery = `
    select distinct atendimento_online_id
    from atendimento.atendimento_online_tramite
    where atdo_tramite_inc_em >= to_timestamp('${startDate}', 'yyyy-mm-dd hh24:mi:ss')
  `;

  try {
    const result = await clienteMaisDB.raw(rawQuery);
    const servicesIds = result.rows.map((obj: {atendimento_online_id: number}) => obj.atendimento_online_id);
    return servicesIds as number[];
  } catch(err: any) {
    throw new Error(`Erro ao buscar registros recentes: ${err.message}`);
  }
}

async function integrateServices() {
  const integrationConfig = await integrationsRepository.getIntegrationConfig('SERVICES_SYNC');
  const canRun = ((!integrationConfig?.isRunning) && integrationConfig?.isActive) ?? false;
  const lastRunDate = integrationConfig?.lastRunDate.toISOString();

  if (!canRun) {
    console.log('[SERVICES_SYNC]: A integração já está rodando ou foi desativada.'.red);
    return;
  }

  await integrationsRepository.changeIntegrationRunningStatus('SERVICES_SYNC', true);
  const startTime = new Date().toISOString();

  try {
    let successQuantity = 0;
    let failQuantity = 0;

    const servicesToIntegrate = await getServicesToIntegrate(lastRunDate!.replace('T', ' '));

    const query = clienteMaisDB.table('atendimento.atendimento_online')
      .innerJoin('atendimento.assunto', 'atendimento.assunto.assunto_id', 'atendimento.atendimento_online.assunto_id')
      .innerJoin('atendimento.unidade_atendimento', 'atendimento.unidade_atendimento.unid_atend_id', 'atendimento.assunto.unid_atend_id')
      .innerJoin('central.sistema', 'central.sistema.sistema_id', 'atendimento.unidade_atendimento.unid_atend_sistema_id')
      .select(
        'atendimento.atendimento_online.atendimento_online_id',
        'atendimento.atendimento_online.assunto_id',
        'atendimento.atendimento_online.atendimento_online_nome',
        'atendimento.atendimento_online.atendimento_online_cpf_cnpj',
        'atendimento.atendimento_online.atendimento_online_email',
        'atendimento.atendimento_online.atendimento_online_geracao',
        'atendimento.atendimento_online.atendimento_online_situacao',
        'atendimento.atendimento_online.atendimento_online_tempo',
        'atendimento.atendimento_online.atendimento_online_cliente_id',
        'atendimento.atendimento_online.atendimento_online_avaliacao',
        'atendimento.atendimento_online.atendimento_online_descricao',
        'atendimento.atendimento_online.atendimento_online_ini_por',
        'atendimento.atendimento_online.atendimento_online_vinc_por',
        'atendimento.atendimento_online.atdo_online_concluido_em',
        'atendimento.atendimento_online.atendimento_online_analise_por',
        'atendimento.atendimento_online.atendimento_online_dev_id',
        'atendimento.atendimento_online.assunto_tipo',
        'central.sistema.sistema_nome',
        'central.sistema.sistema_id'
      )
      .whereNot('atendimento.atendimento_online.assunto_tipo', null)
      .orderBy('atendimento.atendimento_online.atendimento_online_geracao', 'desc');

    console.log(servicesToIntegrate);
    if (servicesToIntegrate.length > 0) {
      query.whereRaw(`atendimento.atendimento_online.atendimento_online_id in (${servicesToIntegrate}) or atendimento.atendimento_online.atendimento_online_geracao >= to_date(?, 'yyyy-mm-dd')`, [lastRunDate?.split('T')[0]]);
    } else {
      query.whereRaw('atendimento.atendimento_online.atendimento_online_geracao >= to_date(?, \'yyyy-mm-dd\')', [lastRunDate?.split('T')[0]]);
    }

    const services = await query.catch(err => {
      throw new Error(`Erro ao buscar registros de integração...\n ${err}`);
    }) as Array<ClienteMaisServices>;

    for (const service of services) {
      try {
        const createdService = await servicesRepository.create(service);

        console.log(`[SERVICES_SYNC] Registro integrado com sucesso... ID: ${createdService?.id}.`.green);
        successQuantity++;

      } catch (err: any) {
        console.log(`[SERVICES_SYNC] Erro ao integrar atendimento... ID: ${service.atendimento_online_id}.`.red);
        await integrationsRepository.saveErrorLog({ registerID: service.atendimento_online_id, process: 'SERVICES_SYNC', message: err.message });
        failQuantity++;
        continue;
      }
    }

    const integrationLog = await internalDB.integrationLog.create({
      data: {
        successQuantity,
        failQuantity,
        startTime: startTime,
        process: 'SERVICES_SYNC',
        status: 'SUCCESS'
      }
    }).catch(err => {
      console.log(`[SERVICES_SYNC]: Erro ao inserir log de integração...\n ${err}`.red);
    });

    console.log(`\n[SERVICES_SYNC]: Integração de atendimentos finalizada! Sucesso: ${integrationLog?.successQuantity} Erros: ${integrationLog?.failQuantity}`.green);
    await integrationsRepository.updateLastRunDate('SERVICES_SYNC');

  } catch (err: any) {
    await internalDB.integrationLog.create({
      data: {
        successQuantity: 0,
        failQuantity: 0,
        startTime: startTime,
        process: 'SERVICES_SYNC',
        status: 'ERROR',
        errorMessage: err.message
      }
    });

    console.log(`[SERVICES_SYNC]: ${err}`.red);

  } finally {
    await integrationsRepository.changeIntegrationRunningStatus('SERVICES_SYNC', false);
  }
}

export { integrateServices };
