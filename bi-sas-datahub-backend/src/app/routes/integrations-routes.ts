import { Request, Response, Router } from 'express';
import { getIntegrationsLogsController } from '../useCases/get-integrations-log';

const integrationsRoutes = Router();

integrationsRoutes.get('/integrations/logs', (request: Request, response: Response) => {
  return getIntegrationsLogsController.handler(request, response);
});

export { integrationsRoutes };
