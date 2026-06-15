import { IntegrationsRepository } from '../../repositories/implementations/integrations-repository';
import { GetIntegrationsLogsController } from './get-integrations-logs-controller';
import { GetIntegrationsLogsUseCase } from './get-integrations-logs-use-case';

const integrationsRepository = new IntegrationsRepository();

const getIntegrationsLogsUseCase = new GetIntegrationsLogsUseCase(integrationsRepository);
const getIntegrationsLogsController = new GetIntegrationsLogsController(getIntegrationsLogsUseCase);

export { getIntegrationsLogsController };
