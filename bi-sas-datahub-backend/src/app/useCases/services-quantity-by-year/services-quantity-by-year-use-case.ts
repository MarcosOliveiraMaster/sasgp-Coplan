import { IServiceRepository } from '../../repositories/interfaces/i-service-repository';
import { ServicesQuantityByYearDTO } from './services-quantity-by-year-dto';

class ServicesQuantityByYearUseCase {
  constructor(
    private servicesRepository: IServiceRepository,
  ) {}

  async execute(data: ServicesQuantityByYearDTO) {
    const servicesQuantityByYear = await this.servicesRepository.getServicesQuantityByYear(data.channel, data.product);

    return { servicesQuantityByYear };
  }
}

export { ServicesQuantityByYearUseCase };
