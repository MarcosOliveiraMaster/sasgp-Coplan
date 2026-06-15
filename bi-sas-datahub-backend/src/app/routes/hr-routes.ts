import { Request, Response, Router } from 'express';
import { hrIndicesController } from '../useCases/hr-indices';

const hrRoutes = Router();

hrRoutes.get('/indices/hr', (request: Request, response: Response) => {
  return hrIndicesController.handler(request, response);
});

export { hrRoutes };
