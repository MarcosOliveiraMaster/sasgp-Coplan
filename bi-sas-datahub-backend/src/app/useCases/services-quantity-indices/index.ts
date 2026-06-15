import { ServiceRepository } from '../../repositories/implementations/service-repository';
import { ServicesQuantityIndicesController } from './services-quantity-indices-controller';
import { ServicesQuantityIndicesUseCase } from './services-quantity-indices-use-case';

const servicesRepository = new ServiceRepository();
const servicesQuantityIndicesUseCase = new ServicesQuantityIndicesUseCase(servicesRepository);
const servicesQuantityIndicesController = new ServicesQuantityIndicesController(servicesQuantityIndicesUseCase);

export { servicesQuantityIndicesController };
