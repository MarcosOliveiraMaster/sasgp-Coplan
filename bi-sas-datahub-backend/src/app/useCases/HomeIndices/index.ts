import { ServiceRepository } from '../../repositories/implementations/service-repository';
import { HomeIndicesUseCase } from './home-indices-use-case';
import { HomeIndicesController } from './home-indices-controller';
import { EmployeesRepository } from '../../repositories/implementations/employees-repository';
import { ServicesInfoRepository } from '../../repositories/implementations/services-info-repository';

const servicesRepository = new ServiceRepository();
const servicesInfoRepository = new ServicesInfoRepository();
const employeesRepository = new EmployeesRepository();

const homeIndicesUseCase = new HomeIndicesUseCase(servicesRepository, servicesInfoRepository, employeesRepository);
const homeIndicesController = new HomeIndicesController(homeIndicesUseCase);

export {  homeIndicesController };
