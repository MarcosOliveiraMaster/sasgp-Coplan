import { IServiceRepository } from '../../repositories/interfaces/i-service-repository';
import { ServicesQuantitiesByClientDTO } from './services-quantity-by-client-dto';

class ServicesQuantitiesByClientUseCase {
  constructor(
    private servicesRepository: IServiceRepository,
  ) {}

  async execute(data: ServicesQuantitiesByClientDTO) {
    const servicesQuantitiesByClient = await this.servicesRepository.getServicesQuantityByClient(data.channel, data.product, data.initialDate, data.finalDate);

    return { servicesQuantitiesByClient };
  }
}

export { ServicesQuantitiesByClientUseCase };
