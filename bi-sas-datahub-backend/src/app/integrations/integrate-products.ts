/* eslint-disable @typescript-eslint/no-explicit-any */

import { ClienteMaisProduct } from '../@types/external-db/cliente-mais-products';
import { clienteMaisDB } from '../database/cliente-mais-db';
import { internalDB } from '../database/internal-db';
import { IntegrationsRepository } from '../repositories/implementations/integrations-repository';
import { ProductsRepository } from '../repositories/implementations/products-repository';
import '@colors/colors';

const productsRepository = new ProductsRepository();
const integrationsRepository = new IntegrationsRepository();

async function integrateProducts() {
  const integrationConfig = await integrationsRepository.getIntegrationConfig('PRODUCTS_SYNC');
  const canRun = ((!integrationConfig?.isRunning) && integrationConfig?.isActive) ?? false;
  // const lastRunDate = integrationConfig?.lastRunDate.toISOString();

  if (!canRun) {
    console.log('[PRODUCTS_SYNC]: A integração já está rodando ou foi desativada.'.red);
    return;
  }

  await integrationsRepository.changeIntegrationRunningStatus('PRODUCTS_SYNC', true);
  const startTime = new Date().toISOString();

  try {
    let successQuantity = 0;
    let failQuantity = 0;

    console.log('[PRODUCTS_SYNC]: Limpando a tabela de produtos...\n'.green);
    await productsRepository.cleanProducts();

    console.log('[PRODUCTS_SYNC]: Iniciando integração...\n'.green);

    const query = clienteMaisDB.table('central.sistema')
      .select(
        'central.sistema.sistema_id',
        'central.sistema.sistema_nome',
        'central.sistema.sistema_chave',
        'central.sistema.sistema_index',
        'central.sistema.sistema_icon',
        'central.sistema.sistema_cor',
        'atendimento.unidade_atendimento.unid_atend_situacao',
        'central.sistema.sistema_data_cadastro',
        'central.sistema.sistema_data_atualizacao',
      )
      .innerJoin('atendimento.unidade_atendimento', 'atendimento.unidade_atendimento.unid_atend_sistema_id', 'central.sistema.sistema_id')
      .where('atendimento.unidade_atendimento.unid_atend_tipo_chamada', 3)
      .whereRaw('trim(atendimento.unidade_atendimento.unid_atend_situacao) = ?', ['A']);

    const products = await query.catch(err => {
      throw new Error(`Erro ao buscar registros de integração...\n ${err}`);
    }) as Array<ClienteMaisProduct>;

    for (const product of products) {
      try {
        const createdProduct = await productsRepository.create(product);

        console.log(`[PRODUCTS_SYNC] Registro integrado com sucesso... ID: ${createdProduct?.id}.`.green);
        successQuantity++;

      } catch (err: any) {
        console.log(`[PRODUCTS_SYNC] Erro ao integrar produto... ID: ${product.sistema_id}.`.red);
        await integrationsRepository.saveErrorLog({ registerID: product.sistema_id, process: 'PRODUCTS_SYNC', message: err.message });
        failQuantity++;
        continue;
      }
    }

    const integrationLog = await internalDB.integrationLog.create({
      data: {
        successQuantity,
        failQuantity,
        startTime: startTime,
        process: 'PRODUCTS_SYNC',
        status: 'SUCCESS'
      }
    }).catch(err => {
      console.log(`[PRODUCTS_SYNC]: Erro ao inserir log de integração...\n ${err}`.red);
    });

    console.log(`\n[PRODUCTS_SYNC]: Integração de produtos finalizada! Sucesso: ${integrationLog?.successQuantity} Erros: ${integrationLog?.failQuantity}`.green);
    await integrationsRepository.updateLastRunDate('PRODUCTS_SYNC');

  } catch (err: any) {
    await internalDB.integrationLog.create({
      data: {
        successQuantity: 0,
        failQuantity: 0,
        startTime: startTime,
        process: 'PRODUCTS_SYNC',
        status: 'ERROR',
        errorMessage: err.message
      }
    });

    console.log(`[PRODUCTS_SYNC]: ${err}`.red);

  } finally {
    await integrationsRepository.changeIntegrationRunningStatus('PRODUCTS_SYNC', false);
  }
}

integrateProducts();

export { integrateProducts };
