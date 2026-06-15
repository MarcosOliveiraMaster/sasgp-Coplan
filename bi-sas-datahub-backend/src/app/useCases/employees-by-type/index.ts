import { EmployeesClienteMaisRepository } from '../../repositories/implementations/employees-clientemais';
import { ServiceRepository } from '../../repositories/implementations/service-repository';
import { EmployeesQuantityByTypeController } from './employee-by-type-controller';
import { EmployeesQuantityByTypeUseCase } from './employee-by-type-use-case';

const employeesClientemaisRepository = new EmployeesClienteMaisRepository();
const servicesRepository = new ServiceRepository();
const employeesQuantityByTypeUseCase = new EmployeesQuantityByTypeUseCase(employeesClientemaisRepository, servicesRepository);
const employeesQuantityByTypeController = new EmployeesQuantityByTypeController(employeesQuantityByTypeUseCase);

export { employeesQuantityByTypeController };
