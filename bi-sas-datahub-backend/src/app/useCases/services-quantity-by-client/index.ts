import { ServiceRepository } from '../../repositories/implementations/service-repository';
import { ServicesQuantitiesByClientController } from './services-quantity-by-client-controller';
import { ServicesQuantitiesByClientUseCase } from './services-quantity-by-client-use-case';

const servicesRepository = new ServiceRepository();
const servicesQuantitiesByClientUseCase = new ServicesQuantitiesByClientUseCase(servicesRepository);
const servicesQuantitiesByClientController = new ServicesQuantitiesByClientController(servicesQuantitiesByClientUseCase);

export { servicesQuantitiesByClientController };
