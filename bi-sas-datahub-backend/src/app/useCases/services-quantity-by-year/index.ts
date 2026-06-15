import { ServiceRepository } from '../../repositories/implementations/service-repository';
import { ServicesQuantityByYearController } from './services-quantity-by-year-controller';
import { ServicesQuantityByYearUseCase } from './services-quantity-by-year-use-case';

const servicesRepository = new ServiceRepository();
const servicesQuantityByYearUseCase = new ServicesQuantityByYearUseCase(servicesRepository);
const servicesQuantityByYearController = new ServicesQuantityByYearController(servicesQuantityByYearUseCase);

export { servicesQuantityByYearController };
