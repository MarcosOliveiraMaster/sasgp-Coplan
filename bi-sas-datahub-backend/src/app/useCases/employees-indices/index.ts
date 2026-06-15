import { ServicesInfoRepository } from '../../repositories/implementations/services-info-repository';
import { EmployeesIndicesUseCase } from './employees-indices-use-case';
import { EmployeesIndicesController } from './employees-indices-controller';

const servicesInfoRepository = new ServicesInfoRepository();
const employeesIndicesUseCase = new EmployeesIndicesUseCase(servicesInfoRepository);
const employeesIndicesController = new EmployeesIndicesController(employeesIndicesUseCase);

export { employeesIndicesController };
