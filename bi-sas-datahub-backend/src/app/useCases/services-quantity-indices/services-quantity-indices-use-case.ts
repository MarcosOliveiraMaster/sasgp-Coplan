import { IServiceRepository } from '../../repositories/interfaces/i-service-repository';
import { ServicesQuantitiesIndicesDTO } from './services-quantity-indices-dto';

class ServicesQuantityIndicesUseCase {
  constructor(
    private servicesRepository: IServiceRepository,
  ) {}

  async execute(data: ServicesQuantitiesIndicesDTO) {
    const [
      totalServicesQuantity,
      finishedServicesQuantity,
      finishedStockServicesQuantity,
      totalAccumulated,
    ] = await Promise.all([
      this.servicesRepository.getServicesQuantity(false, data.channel, data.product, data.initialDate, data.finalDate),
      this.servicesRepository.getServicesQuantity(true, data.channel, data.product, data.initialDate, data.finalDate),
      this.servicesRepository.getFinishedStockServicesQuantity(data.channel, data.product, data.initialDate, data.finalDate),
      this.servicesRepository.getTotalAccumulatedServices(data.channel, data.product, data.finalDate) //Following the rule of accumulated services, the initial date would be irrelevant
    ]);

    const totalServicesStock = (totalServicesQuantity ?? 0) - (finishedStockServicesQuantity ?? 0);

    return {
      totalServicesQuantity: Number(totalServicesQuantity),
      finishedServicesQuantity: Number(finishedServicesQuantity),
      totalServicesStock,
      totalAccumulated
    };
  }
}

export { ServicesQuantityIndicesUseCase };
