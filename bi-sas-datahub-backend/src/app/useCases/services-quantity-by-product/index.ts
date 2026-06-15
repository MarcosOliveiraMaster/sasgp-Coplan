import { ServiceRepository } from '../../repositories/implementations/service-repository';
import { ServicesQuantitiesByProductController } from './services-quantity-by-product-controller';
import { ServicesQuantitiesByProductUseCase } from './services-quantity-by-product-use-case';

const servicesRepository = new ServiceRepository();
const servicesQuantitiesByProductUseCase = new ServicesQuantitiesByProductUseCase(servicesRepository);
const servicesQuantitiesByProductController = new ServicesQuantitiesByProductController(servicesQuantitiesByProductUseCase);

export { servicesQuantitiesByProductController };
