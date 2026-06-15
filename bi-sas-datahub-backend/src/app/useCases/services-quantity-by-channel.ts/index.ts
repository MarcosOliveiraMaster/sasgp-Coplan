import { ServiceRepository } from '../../repositories/implementations/service-repository';
import { ServicesQuantityByChannelController } from './services-quantity-by-channel-controller';
import { ServicesQuantityByChannelUseCase } from './services-quantity-by-channel-use-case';

const servicesRepository = new ServiceRepository();
const servicesQuantityByChannelUseCase = new ServicesQuantityByChannelUseCase(servicesRepository);
const servicesQuantityByChannelController = new ServicesQuantityByChannelController(servicesQuantityByChannelUseCase);

export { servicesQuantityByChannelController };
