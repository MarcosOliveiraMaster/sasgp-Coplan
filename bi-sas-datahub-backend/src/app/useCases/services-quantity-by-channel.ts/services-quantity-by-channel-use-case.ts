import { IServiceRepository } from '../../repositories/interfaces/i-service-repository';
import { ServicesQuantityByChannelDTO } from './services-quantity-by-channel-dto';

class ServicesQuantityByChannelUseCase {
  constructor(
    private servicesRepository: IServiceRepository,
  ) {}

  async execute(data: ServicesQuantityByChannelDTO) {
    const servicesQuantityByChannel = await this.servicesRepository.getServicesQuantityByChannel(data.product, data.initialDate, data.finalDate);

    return { servicesQuantityByChannel };
  }
}

export { ServicesQuantityByChannelUseCase };
