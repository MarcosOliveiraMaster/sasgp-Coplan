import '@colors/colors';
import { IntegrationsProcess } from '@prisma/client';
import { IntegrationsRepository } from '../../repositories/implementations/integrations-repository';

(async function populateIntegrationsProcess() {
  const integrationsRepository = new IntegrationsRepository();

  for ( const process of Object.values(IntegrationsProcess) ) {
    const processAlreadyCreated = await integrationsRepository.getIntegrationConfig(process);

    if (processAlreadyCreated) {
      console.log(`[${processAlreadyCreated.integration}] Processo já existente... Pulando...`.blue);
      continue;
    }

    const createdProcess = await integrationsRepository.addIntegrationProcess(process);
    console.log(`[${createdProcess?.integration}] Processo adicionado com sucesso...`.green);
  }
})();
