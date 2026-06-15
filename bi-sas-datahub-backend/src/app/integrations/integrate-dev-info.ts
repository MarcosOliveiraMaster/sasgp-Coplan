import '@colors/colors';
import { internalDB } from '../database/internal-db';
import { EmployeesRepository } from '../repositories/implementations/employees-repository';
import { DevOSInfo } from '../@types/external-db/dev-os-info';
import { clienteMaisDB } from '../database/cliente-mais-db';
import { IntegrationsRepository } from '../repositories/implementations/integrations-repository';

const employeesRepository = new EmployeesRepository();
const integrationsRepository = new IntegrationsRepository();

async function integrateDevInfo() {
  const integrationConfig = await integrationsRepository.getIntegrationConfig('DEV_INFO_SYNC');
  const canRun = ((!integrationConfig?.isRunning) && integrationConfig?.isActive) ?? false;

  if (!canRun) {
    console.log('[DEV_INFO_SYNC]: A integração já está rodando ou foi desativada.'.red);
    return;
  }

  await integrationsRepository.changeIntegrationRunningStatus('DEV_INFO_SYNC', true);
  const startTime = new Date().toISOString();

  try {
    let successQuantity = 0;
    let failQuantity = 0;

    console.log('[DEV_INFO_SYNC] Iniciando sincronização das informações dos desenvolvedores...\n'.brightGreen);

    const result = await clienteMaisDB.raw(`
          select aop.atendimento_online_id, aop.atdo_plan_id,ua.usuario_id ,p.pessoa_razao_social, aop.atdo_plan_inc_em, aop.atdo_plan_tempo, usuario_atend_carga_horaria , aop.atdo_plan_data, s2.sistema_nome  as sistem_os , json_agg(s.sistema_nome)::varchar as lista_sistemas
          from atendimento.usuario_atendimento ua
          inner join central.usuario u on u.usuario_id = ua.usuario_id
          inner join central.pessoa p on p.pessoa_id = u.pessoa_id
          left join central.sistema s on s.sistema_id::varchar in (select *  from json_array_elements_text(usuario_atend_sistema_json::json))
          left join atendimento.atendimento_online_planejar aop on aop.atdo_plan_dev_id  = ua.usuario_id
          left join atendimento.atendimento_online ao on ao.atendimento_online_id  = aop.atendimento_online_id
          left join atendimento.assunto a on a.assunto_id = ao.assunto_id
          left join atendimento.unidade_atendimento ua2 on ua2.unid_atend_id = a.unid_atend_id
          left join central.sistema s2 on s2.sistema_id = ua2.unid_atend_sistema_id
          where ua.usuario_atend_tipo = 4
            and aop.atdo_plan_data is not null
          group by aop.atdo_plan_id ,ua.usuario_id ,p.pessoa_razao_social , usuario_atend_carga_horaria , aop.atdo_plan_data, aop.atdo_plan_tempo,s2.sistema_nome
          order by 5 desc
          limit 2000
    `)
      .catch(err => {
        throw new Error(`Erro ao buscar registros de integração...\n ${err}`);
      });

    const infos: Array<DevOSInfo> = result?.rows;

    for (const info of infos) {
      try {
        const createdInfo = await employeesRepository.createDevInfo(info);
        console.log(`[DEV_INFO_SYNC] Registro integrado com sucesso... ID: ${createdInfo?.planejamentoID}.`.green);
        successQuantity++;
      } catch (err: any) {
        console.log(`[DEV_INFO_SYNC] Erro ao integrar informação do desenvolvedor... ID: ${info.atdo_plan_id}.`.red);
        await integrationsRepository.saveErrorLog({registerID: info.atdo_plan_id, process: 'DEV_INFO_SYNC', message: err.message});
        failQuantity++;
        continue;
      }
    }

    const integrationLog = await internalDB.integrationLog.create({
      data: {
        successQuantity,
        failQuantity,
        startTime: startTime,
        process: 'DEV_INFO_SYNC',
        status: 'SUCCESS'
      }
    }).catch(err => {
      console.log(`[DEV_INFO_SYNC]: Erro ao inserir log de integração...\n ${err}`.red);
    });

    console.log(`\n[DEV_INFO_SYNC]: Integração das informações dos desenvolvedores finalizada! Sucesso: ${integrationLog?.successQuantity} Erros: ${integrationLog?.failQuantity}`.green);
    await integrationsRepository.updateLastRunDate('DEV_INFO_SYNC');
  } catch (err: any) {
    await internalDB.integrationLog.create({
      data: {
        successQuantity: 0,
        failQuantity: 0,
        startTime: startTime,
        process: 'DEV_INFO_SYNC',
        status: 'ERROR',
        errorMessage: err.message
      }
    });

    console.log(`[DEV_INFO_SYNC]: ${err}`);
  } finally {
    await integrationsRepository.changeIntegrationRunningStatus('DEV_INFO_SYNC', false);
  }
}

export {integrateDevInfo};