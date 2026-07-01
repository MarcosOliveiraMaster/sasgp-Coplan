import { Request, Response, Router } from 'express';
import { homeIndicesController } from '../useCases/HomeIndices';
import { newVsFinishedController } from '../useCases/new-vs-finished-indice';
import { servicesQuantityIndicesController } from '../useCases/services-quantity-indices';
import { servicesQuantityByYearController } from '../useCases/services-quantity-by-year';
import { servicesQuantityByChannelController } from '../useCases/services-quantity-by-channel.ts';
import { servicesQuantitiesByClientController } from '../useCases/services-quantity-by-client';
import { servicesQuantitiesByProductController } from '../useCases/services-quantity-by-product';
import { clientServiceIndicesController } from '../useCases/client-services-indices';
import { fluxogramController } from '../useCases/fluxogram';
import { servicesQuantityByUserTypeController } from '../useCases/services-quantity-by-user-type';
import { stockOsListController } from '../useCases/stock-os-list';
import { stockOsGroupByController } from '../useCases/stock-os-group-by';

const serviceRoutes = Router();

serviceRoutes.get('/indices/home', (request: Request, response: Response) => {
  return homeIndicesController.handler(request, response);
});

serviceRoutes.get('/services/new_vs_finished', (request: Request, response: Response) => {
  return newVsFinishedController.handler(request, response);
});

serviceRoutes.get('/services/quantities', (request: Request, response: Response) => {
  return servicesQuantityIndicesController.handler(request, response);
});

serviceRoutes.get('/services/quantities/year', (request: Request, response: Response) => {
  return servicesQuantityByYearController.handler(request, response);
});

serviceRoutes.get('/services/quantities/product', (request: Request, response: Response) => {
  return servicesQuantitiesByProductController.handler(request, response);
});

serviceRoutes.get('/services/quantities/channel', (request: Request, response: Response) => {
  return servicesQuantityByChannelController.handler(request, response);
});

serviceRoutes.get('/services/quantities/client', (request: Request, response: Response) => {
  return servicesQuantitiesByClientController.handler(request, response);
});

serviceRoutes.get('/services/quantities/client/:clientId', (request: Request, response: Response) => {
  return clientServiceIndicesController.handler(request, response);
});

serviceRoutes.get('/services/quantities/status', (request: Request, response: Response) => {
  return fluxogramController.handler(request, response);
});

serviceRoutes.get('/services/quantities/user/types', (request: Request, response: Response) => {
  return servicesQuantityByUserTypeController.handler(request, response);
});

serviceRoutes.get('/services/os/list', (request: Request, response: Response) => {
  return stockOsListController.handler(request, response);
});

serviceRoutes.get('/services/os/group-by', (request: Request, response: Response) => {
  return stockOsGroupByController.handler(request, response);
});

export { serviceRoutes };
