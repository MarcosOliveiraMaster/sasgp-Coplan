import { IServiceRepository } from '../../repositories/interfaces/i-service-repository';
import { ServicesQuantitiesByProductDTO } from './services-quantity-by-product-dto';

class ServicesQuantitiesByProductUseCase {
  constructor(
    private servicesRepository: IServiceRepository,
  ) {}

  async execute(data: ServicesQuantitiesByProductDTO) {
    const servicesQuantityByProduct = await this.servicesRepository.getServicesQuantityByProduct(data.channel, data.initialDate, data.finalDate);

    return { servicesQuantityByProduct };
  }
}

export { ServicesQuantitiesByProductUseCase };
