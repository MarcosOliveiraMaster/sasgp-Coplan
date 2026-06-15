import { Request, Response, Router } from 'express';
import { devsOsQuantityController } from '../useCases/devs-os-quantity';
import { devOsDetailsController } from '../useCases/dev-os-details';
import { devOverviewController } from '../useCases/dev-os-details-overview';
import { devsStatusController } from '../useCases/devs-status';

const devsRoutes = Router();

devsRoutes.get('/devs/os/quantity', (request: Request, response: Response) => {
  return devsOsQuantityController.handler(request, response);
});

// devsRoutes.get('/devs/os/details/:devID', (request: Request, response: Response) => {
//   return devOsDetailsController.handler(request, response);
// });

devsRoutes.get('/devs/os/details/:devID', (request: Request, response: Response) => {
  return devOsDetailsController.handlerV2(request, response);
});

// devsRoutes.get('/devs/os/details/:devID/overview', (request: Request, response: Response) => {
//   return devOverviewController.handler(request, response);
// });

devsRoutes.get('/devs/os/details/:devID/overview', (request: Request, response: Response) => {
  return devOverviewController.handlerV2(request, response);
});

devsRoutes.get('/devs/os/status', (request: Request, response: Response) => {
  return devsStatusController.handle(request, response);
});

export { devsRoutes };
