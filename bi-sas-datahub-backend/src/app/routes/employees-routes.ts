import { Request, Response, Router } from 'express';
import { employeesIndicesController } from '../useCases/employees-indices';
import { servicesQuantityByEmployeeByYearController } from '../useCases/sevices-quantity-by-employee-by-year';
import { servicesQuantityByEmployeeDetailsController } from '../useCases/sevices-quantity-by-employee-details';
import { employeesQuantityByTypeController } from '../useCases/employees-by-type';

const employeesRoutes = Router();

employeesRoutes.get('/indices/employees', (request: Request, response: Response) => {
  return employeesIndicesController.handler(request, response);
});

employeesRoutes.get('/employees/quantity/year', (request: Request, response: Response) => {
  return servicesQuantityByEmployeeByYearController.handler(request, response);
});

employeesRoutes.get('/employees/quantity/details/:userID', (request: Request, response: Response) => {
  return servicesQuantityByEmployeeDetailsController.handler(request, response);
});

employeesRoutes.get('/employees/quantity/types', (request: Request, response: Response) => {
  return employeesQuantityByTypeController.handler(request,response);
});

export { employeesRoutes };
