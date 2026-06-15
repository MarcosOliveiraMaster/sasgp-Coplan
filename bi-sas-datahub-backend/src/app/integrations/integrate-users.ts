/* eslint-disable @typescript-eslint/no-explicit-any */

import '@colors/colors';
import { internalDB } from '../database/internal-db';
import { clienteMaisDB } from '../database/cliente-mais-db';
import { UsuarioBI } from '../@types/external-db/usuario-bi';
import { UsersRepository } from '../repositories/implementations/users-repository';
import { IntegrationsRepository } from '../repositories/implementations/integrations-repository';

const usersRepository = new UsersRepository();
const integrationsRepository = new IntegrationsRepository();

async function integrateUsers() {
  const integrationConfig = await integrationsRepository.getIntegrationConfig('USERS_SYNC');
  const canRun = ((!integrationConfig?.isRunning) && integrationConfig?.isActive);

  if (!canRun) {
    console.log('[USERS_SYNC]: A integração já está rodando ou foi desativada.'.red);
    return;
  }

  await integrationsRepository.changeIntegrationRunningStatus('USERS_SYNC', true);
  const startTime = new Date().toISOString();

  try {
    let successQuantity = 0;
    let failQuantity = 0;

    console.log('[USERS_SYNC] Iniciando sincronização das informações dos usuários...\n'.brightGreen);
    const usersAlreadyIntegrated = await usersRepository.findAll();
    const usersAlreadyIntegratedIds = usersAlreadyIntegrated?.map( user => user.pessoaID ) ?? [];


    const query = clienteMaisDB.table('central.usuario')
      .innerJoin('central.pessoa', 'central.pessoa.pessoa_id', 'central.usuario.pessoa_id')
      .innerJoin('atendimento.usuario_atendimento', 'atendimento.usuario_atendimento.usuario_id', 'central.usuario.usuario_id');

    if (usersAlreadyIntegratedIds.length > 0) {
      query.whereIn('central.pessoa.pessoa_id', usersAlreadyIntegratedIds);
    }

    const result = await query.catch(err => {
      throw new Error(`Erro ao buscar registros de integração...\n ${err}`);
    });

    const users: Array<UsuarioBI> = result;

    for (const user of users) {
      try {
        const createdUser = await usersRepository.create(user);

        console.log(`[USERS_SYNC] Registro integrado com sucesso... ID: ${createdUser?.pessoaID}.`.green);
        successQuantity++;

      } catch (err: any) {
        console.log(err);
        console.log(`[USERS_SYNC] Erro ao integrar usuário... ID: ${user.pessoa_id}.`.red);
        await integrationsRepository.saveErrorLog({registerID: user.pessoa_id as number, process: 'USERS_SYNC', message: err.message});
        failQuantity++;
        continue;
      }
    }

    const integrationLog = await internalDB.integrationLog.create({
      data: {
        successQuantity,
        failQuantity,
        startTime: startTime,
        process: 'USERS_SYNC',
        status: 'SUCCESS'
      }
    }).catch(err => {
      console.log(`[USERS_SYNC]: Erro ao inserir log de integração...\n ${err}`.red);
    });

    console.log(`\n[USERS_SYNC]: Integração dos usuários finalizada! Sucesso: ${integrationLog?.successQuantity} Erros: ${integrationLog?.failQuantity}`.green);
    await integrationsRepository.updateLastRunDate('USERS_SYNC');

  } catch (err: any) {
    await internalDB.integrationLog.create({
      data: {
        successQuantity: 0,
        failQuantity: 0,
        startTime: startTime,
        process: 'USERS_SYNC',
        status: 'ERROR',
        errorMessage: err.message
      }
    });

    console.log(`[USERS_SYNC]: ${err}`);
  } finally {
    await integrationsRepository.changeIntegrationRunningStatus('USERS_SYNC', false);
  }
}

export {integrateUsers};
