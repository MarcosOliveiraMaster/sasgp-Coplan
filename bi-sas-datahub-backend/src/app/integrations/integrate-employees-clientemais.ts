import { clienteMaisDB } from '../database/cliente-mais-db';
import { internalDB } from '../database/internal-db';
import '@colors/colors';
import { EmployeesClientemaisType } from '../@types/external-db/employees-clientemais';
import { EmployeesClienteMaisRepository } from '../repositories/implementations/employees-clientemais';
import { IntegrationsRepository } from '../repositories/implementations/integrations-repository';

async function integrateEmployeesClienteMais() {
  const employeesClientemaisRepository = new EmployeesClienteMaisRepository();
  const integrationsRepository = new IntegrationsRepository();

  const integrationConfig = await integrationsRepository.getIntegrationConfig('EMPLOYEES_CLIENTEMAIS_SYNC');
  const canRun = ((!integrationConfig?.isRunning) && integrationConfig?.isActive) ?? false;

  if (!canRun) {
    console.log('[EMPLOYEES_CLIENTEMAIS_SYNC]: A integração já está rodando ou foi desativada'.red);
    return;
  }

  await integrationsRepository.changeIntegrationRunningStatus('EMPLOYEES_CLIENTEMAIS_SYNC', true);
  const startTime = new Date().toISOString();

  try {
    let successQuantity = 0;
    let failQuantity = 0;

    const records = await clienteMaisDB.table('atendimento.atendimento_online')
      .select('central.pessoa.pessoa_id', 'central.usuario.usuario_id', 'central.pessoa.pessoa_razao_social', 'central.pessoa.pessoa_cpf_cnpj', 'central.pessoa.pessoa_email', 'atendimento.usuario_atendimento.usuario_atend_tipo', 'atendimento.usuario_atendimento.usuario_atend_status')
      .innerJoin('central.usuario', 'central.usuario.usuario_id', 'atendimento.atendimento_online.atendimento_online_ini_por')
      .innerJoin('central.pessoa', 'central.pessoa.pessoa_id', 'central.usuario.pessoa_id')
      .innerJoin('atendimento.usuario_atendimento', 'atendimento.usuario_atendimento.usuario_id', 'central.usuario.usuario_id')
      .groupBy('central.pessoa.pessoa_id', 'central.usuario.usuario_id', 'central.pessoa.pessoa_razao_social', 'central.pessoa.pessoa_cpf_cnpj', 'central.pessoa.pessoa_email', 'atendimento.usuario_atendimento.usuario_atend_tipo', 'atendimento.usuario_atendimento.usuario_atend_status')
      .catch(err => {
        throw new Error(`Erro ao buscar registros de integração...\n ${err}`);
      }) as Array<EmployeesClientemaisType>;

    for (const record of records) {
      try {
        const insertedEmployee = await employeesClientemaisRepository.create(record);

        console.log(`[EMPLOYEES_CLIENTEMAIS_SYNC] Registro integrado com sucesso... ID: ${insertedEmployee?.usuarioID}.`.green);
        successQuantity++;

      } catch (err: any) {
        console.log(`[EMPLOYEES_CLIENTEMAIS_SYNC] Erro ao integrar registro... ID: ${record.usuario_id}.`.red);
        await integrationsRepository.saveErrorLog({registerID: record.usuario_id, process: 'EMPLOYEES_CLIENTEMAIS_SYNC', message: err.message});
        failQuantity++;
        continue;
      }
    }

    const integrationLog = await internalDB.integrationLog.create({
      data: {
        successQuantity,
        failQuantity,
        startTime: startTime,
        process: 'EMPLOYEES_CLIENTEMAIS_SYNC',
        status: 'SUCCESS'
      }
    }).catch(err => {
      console.log(`[EMPLOYEES_CLIENTEMAIS_SYNC]: Erro ao inserir log de integração...\n ${err}`.red);
    });

    console.log(`\n[EMPLOYEES_CLIENTEMAIS_SYNC]: Integração finalizada! Sucesso: ${integrationLog?.successQuantity} Erros: ${integrationLog?.failQuantity}`.green);
    await integrationsRepository.updateLastRunDate('EMPLOYEES_CLIENTEMAIS_SYNC');

  } catch (err: any) {
    await internalDB.integrationLog.create({
      data: {
        successQuantity: 0,
        failQuantity: 0,
        startTime: startTime,
        process: 'EMPLOYEES_CLIENTEMAIS_SYNC',
        status: 'ERROR',
        errorMessage: err.message
      }
    });

    console.log(`[EMPLOYEES_CLIENTEMAIS_SYNC]: ${err}`);

  } finally {
    await integrationsRepository.changeIntegrationRunningStatus('EMPLOYEES_CLIENTEMAIS_SYNC', false);
  }
}

export {integrateEmployeesClienteMais};
