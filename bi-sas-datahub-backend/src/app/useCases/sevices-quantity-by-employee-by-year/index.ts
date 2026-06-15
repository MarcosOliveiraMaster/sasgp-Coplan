import { EmployeesClienteMaisRepository } from '../../repositories/implementations/employees-clientemais';
import { ServiceRepository } from '../../repositories/implementations/service-repository';
import { ServicesQuantityByEmployeeByYearController } from './services-quantity-by-employee-by-year-controller';
import { ServicesQuantityByEmployeeByYearUseCase } from './services-quantity-by-employee-by-year-use-case';

const employeesClientemaisRepository = new EmployeesClienteMaisRepository();
const servicesRepository = new ServiceRepository();
const servicesQuantityByEmployeeByYearUseCase = new ServicesQuantityByEmployeeByYearUseCase(employeesClientemaisRepository, servicesRepository);
const servicesQuantityByEmployeeByYearController = new ServicesQuantityByEmployeeByYearController(servicesQuantityByEmployeeByYearUseCase);

export { servicesQuantityByEmployeeByYearController };
