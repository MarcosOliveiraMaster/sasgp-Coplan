import { EmployeesClienteMaisRepository } from '../../repositories/implementations/employees-clientemais';
import { ServicesQuantityByEmployeeDetailsController } from './services-quantity-by-employee-details-controller';
import { ServicesQuantityByEmployeeDetailsUseCase } from './services-quantity-by-employee-details-use-case';

const employeesClientemaisRepository = new EmployeesClienteMaisRepository();
const servicesQuantityByEmployeeDetailsUseCase = new ServicesQuantityByEmployeeDetailsUseCase(employeesClientemaisRepository);
const servicesQuantityByEmployeeDetailsController = new ServicesQuantityByEmployeeDetailsController(servicesQuantityByEmployeeDetailsUseCase);

export { servicesQuantityByEmployeeDetailsController };
