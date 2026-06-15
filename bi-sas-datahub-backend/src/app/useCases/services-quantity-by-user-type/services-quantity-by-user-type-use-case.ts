import { IServiceRepository } from '../../repositories/interfaces/i-service-repository';
import { ServicesQuantityByUserTypeDTO } from './services-quantity-by-user-type-dto';

class ServicesQuantityByUserTypeUseCase {
  constructor(
    private servicesRepository: IServiceRepository,
  ) {}

  async execute(data: ServicesQuantityByUserTypeDTO) {
    const [servicesQuantityByUserType] = await this.servicesRepository.servicesQuantityByUserType(data.channel, data.product, data.initialDate, data.finalDate) as Record<string, number>[];

    const servicesByType = Object.keys(servicesQuantityByUserType).map(key => ({type: key, quantity: servicesQuantityByUserType[key]}));

    return servicesByType;
  }
}

export { ServicesQuantityByUserTypeUseCase };
