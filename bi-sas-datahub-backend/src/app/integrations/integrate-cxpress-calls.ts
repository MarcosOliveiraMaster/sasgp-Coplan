/* eslint-disable @typescript-eslint/no-explicit-any */

import axios from 'axios';
import dotenv from 'dotenv';
import '@colors/colors';
import { LigacaoRepository } from '../repositories/implementations/ligacao-repository';
import { CallCxpress, ExtensionCxpress, QueueCxpress } from '../@types/internal-db/call-cxpress';
import { internalDB } from '../database/internal-db';
import { IntegrationsRepository } from '../repositories/implementations/integrations-repository';
import { ServicesInfoRepository } from '../repositories/implementations/services-info-repository';
import { ClienteMaisServices } from '../@types/external-db/cliente-mais-services';
import * as http from 'http';
import * as https from 'https';

dotenv.config();

type CallsInfo = {
    calls: CallCxpress[],
    queues: QueueCxpress[],
    extensions: ExtensionCxpress[]
}

const request = axios.create({
  baseURL: 'https://api.voz.cxpress.io/api'
});

async function getToken() {
  const email = 'kerollaine.ribeiro@coplanmt.com.br';
  const password = '32612036';
  const body = {
    email: email,
    password: password,
    type: 'account'
  };

  const response = await request('/auth/token', {
    method: 'post',
    data: body
  });

  const {access_token} = response.data;

  return access_token;
}

function makeRequest(url: string, token: string, method?: string) {
  return request(url, {
    method: method ?? 'get',
    // Both lines are to prevent socket hang up error
    httpAgent: new http.Agent({ keepAlive: true }),
    httpsAgent: new https.Agent({ keepAlive: true }),
    headers: {
      'x-access-token': token
    }
  });
}

function formatDate(date: Date) {
  const day = date.getDate();
  const month = date.getUTCMonth() + 1;
  const year = date.getUTCFullYear();
  return `${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}-${year}`;
}

async function getData(initialDate: string, finalDate: string) {
  const token = await getToken();
  const LIMIT = 60;

  // extension calls
  const extensionCallsUrl = `/call-extension/list?start=${initialDate}&end=${finalDate}&limit=${LIMIT}`;
  // first call with totalDocs
  const firstCallResponse = await makeRequest(extensionCallsUrl, token);
  // const totalCalls = firstCallResponse.data.totalDocs;
  const totalPages = firstCallResponse.data.totalPages;
  // second call fetching docs
  let calls: any = [];
  calls = calls.concat(firstCallResponse.data.docs);
  for (let page = 2; page < totalPages+1; page++) {
    const url = `/call-extension/list?start=${initialDate}&end=${finalDate}&limit=${LIMIT}&page=${page}`;
    const callResponse = await makeRequest(url, token);
    calls = calls.concat(callResponse.data.docs);
  }
  // const callResponse = await makeRequest(`${extensionCallsUrl}&limit=${totalCalls}`, token);
  // const calls = callResponse.data.docs;

  // extension
  const extensionsUrl = '/extension/list';
  // first call totalDocs
  const firstExtensionResponse = await makeRequest(extensionsUrl, token, 'post');
  const totalExtensions = firstExtensionResponse.data.totalDocs;
  // second call fetching docs
  const extensionResponse = await makeRequest(`${extensionsUrl}?limit=${totalExtensions}`, token, 'post');
  const extensions = extensionResponse.data.docs;
  // extract queue
  const queues: QueueCxpress[] = [];
  const queuesIds: string[] = [];
  for (const extension of extensions) {
    const extensionQueues = extension.queues;
    extensionQueues.forEach((queue: QueueCxpress) => {
      if (!queuesIds.some((id: string) => id == queue._id)) {
        queues.push(queue);
        queuesIds.push(queue._id);
      }
    });
  }

  return {calls, extensions, queues};
}

async function integrateCxpressCalls(calls: CallCxpress[], integrationsRepository: IntegrationsRepository) {
  const ligacaoRepository = new LigacaoRepository();

  let successQuantity = 0;
  let failQuantity = 0;

  for (const doc of calls) {
    try {
      const insertedLigacao = await ligacaoRepository.create({
        date: new Date(doc.created_at),
        idApi: doc._id,
        origin: doc.origin,
        destiny: doc.destiny,
        duration: doc.duration,
        durationWithCost: doc.duration_with_cost,
        status: doc.status,
        value: doc.call_cost
      });
      console.log(`[CALL_SYNC]: Ligação inserida com sucesso... ID ${insertedLigacao.idApi}`.green);
      successQuantity++;
    } catch (err: any) {
      console.log(`[CALL_SYNC]: Houve um erro ao integrar ligação... ID: ${doc._id}\n${err}`.red);
      await integrationsRepository.saveErrorLog({registerID: doc._id, process: 'CALL_SYNC', message: err.message});
      failQuantity++;
    }
  }

  return {successQuantity, failQuantity};
}

async function integrateCallsToServices(callsInfo: CallsInfo, integrationsRepository: IntegrationsRepository) {
  const servicesInfoRepository = new ServicesInfoRepository();

  const {calls, queues, extensions} = callsInfo;

  let successQuantity = 0;
  let failQuantity = 0;

  const nameProductMap: Record<string, any[] | null> = {
    'suporte administrativo': ['Administrativo', 3],
    'recepcao': ['Atendimento', 19],
    'projeto barra dos garcas': null,
    'suporte recursos humanos': ['RH', 11],
    'suporte tributario': ['Tributário', 1],
    'suporte contabil': ['Contábil', 2],
    'suporte aplic': ['APLIC', 13],
    'suporte apli': ['APLIC', 13],
    'recursos humanos': ['RH', 11],
    'suporte educacao': ['Educação', 8],
    'financeiro': ['Contábil', 2],
    'comercial': ['Administrativo', 3]
  };

  for (const call of calls) {
    const clienteMaisService = {} as ClienteMaisServices;

    clienteMaisService.atendimento_online_id = call._id;
    clienteMaisService.atendimento_online_geracao = new Date(call.created_at);
    clienteMaisService.atdo_online_concluido_em = new Date(call.created_at);
    clienteMaisService.assunto_tipo = 2;
    clienteMaisService.atendimento_online_tempo = call.duration.toString();
    // get queue info
    if (call.id_queue) {
      const queue = queues.find(queue => queue.id_queue == call.id_queue);
      const mappedProduct = nameProductMap[queue!.name];
      if (mappedProduct) {
        const [product, productId] = mappedProduct;
        clienteMaisService.sistema_nome = product;
        clienteMaisService.sistema_id = productId;
      }
    }
    // attendant info
    const participants = call.participants;
    const participant = participants.find(participant => participant.type == 'extension');
    if (participant) {
      const extension = extensions.find(extension => extension.extension == participant.number);
      clienteMaisService.atendimento_online_nome = extension?.alias ?? extension?.accounts?.name ?? '';
      clienteMaisService.atendimento_online_email = extension?.accounts?.email ?? '';
    }
    clienteMaisService.atendimento_online_situacao = 19;

    await servicesInfoRepository.create(clienteMaisService)
      .then(createdService => {
        successQuantity += 1;
        console.log(`[CALL_SYNC]: Ligação inserida em serviços com sucesso... ID ${createdService?.id}`.green);
      })
      .catch(err => {
        failQuantity += 1;
        console.log(`[CALL_SYNC]: Houve um erro ao integrar ligação em serviços... ID: ${call._id}\n${err}`.red);
        integrationsRepository.saveErrorLog({registerID: call._id, process: 'CALL_SYNC', message: err.message});
      });
  }

  return {successQuantity, failQuantity};
}

async function integrateCalls() {
  const integrationsRepository = new IntegrationsRepository();
  const integrationConfig = await integrationsRepository.getIntegrationConfig('CALL_SYNC');
  const canRun = ((!integrationConfig?.isRunning) && integrationConfig?.isActive) ?? false;
  const lastRunDate = integrationConfig!.lastRunDate;

  if (!canRun) {
    console.log('[CALL_SYNC]: A integração já está rodando ou foi desativada.'.red);
    return;
  }

  await integrationsRepository.changeIntegrationRunningStatus('CALL_SYNC', true);
  const startTime = new Date().toISOString();
  const startDate = formatDate(lastRunDate);
  const endDate = formatDate(new Date());

  try {
    const {calls, extensions, queues} = await getData(startDate, endDate)
      .catch(err => {
        throw new Error(`Erro ao buscar dados de integração: ${err.message}`);
      });

    const callsIntegration = integrateCxpressCalls(calls, integrationsRepository).then(data => {
      const {successQuantity, failQuantity} = data;
      return internalDB.integrationLog.create({
        data: {
          successQuantity,
          failQuantity,
          startTime,
          process: 'CALL_SYNC',
          status: 'SUCCESS',
        }
      });
    });

    const callsToServicesIntegration = integrateCallsToServices({calls, queues, extensions}, integrationsRepository).then(data => {
      const {successQuantity, failQuantity} = data;
      return internalDB.integrationLog.create({
        data: {
          successQuantity,
          failQuantity,
          startTime,
          process: 'CALL_SYNC',
          status: 'SUCCESS',
        }
      });
    });

    await Promise.all([callsIntegration, callsToServicesIntegration]);

    await integrationsRepository.updateLastRunDate('CALL_SYNC');

  } catch(err: any) {
    await internalDB.integrationLog.create({
      data: {
        successQuantity: 0,
        failQuantity: 0,
        startTime,
        process: 'CALL_SYNC',
        status: 'ERROR',
        errorMessage: err.message
      }
    });
    console.log(`[CALL_SYNC]: Houve um erro: ${err}`.red);
  } finally {
    await integrationsRepository.changeIntegrationRunningStatus('CALL_SYNC', false);
  }
}

export {integrateCalls};
