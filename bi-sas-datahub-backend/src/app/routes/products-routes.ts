import { Request, Response, Router } from 'express';
import { listProductsController } from '../useCases/list-products';

const productsRoutes = Router();

productsRoutes.get('/products', (request: Request, response: Response) => {
  return listProductsController.handler(request, response);
});

export { productsRoutes };
