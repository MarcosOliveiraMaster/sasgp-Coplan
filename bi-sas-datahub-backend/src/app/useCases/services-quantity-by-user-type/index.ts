import { ServiceRepository } from '../../repositories/implementations/service-repository';
import { ServicesQuantityByUserTypeController } from './services-quantity-by-user-type-controller';
import { ServicesQuantityByUserTypeUseCase } from './services-quantity-by-user-type-use-case';

const servicesRepository = new ServiceRepository();
const servicesQuantityByUserTypeUseCase = new ServicesQuantityByUserTypeUseCase(servicesRepository);
const servicesQuantityByUserTypeController = new ServicesQuantityByUserTypeController(servicesQuantityByUserTypeUseCase);

export { servicesQuantityByUserTypeController };
