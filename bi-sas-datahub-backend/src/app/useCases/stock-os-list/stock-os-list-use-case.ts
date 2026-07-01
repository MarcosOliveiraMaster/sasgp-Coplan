import { IServiceRepository } from '../../repositories/interfaces/i-service-repository';

interface StockOsListParams {
  type: 'new' | 'finished' | 'stock' | 'accumulated';
  initialDate: string;
  finalDate: string;
  channel?: string;
  product?: number;
  page?: number;
  limit?: number;
  search?: string;
  atendente?: string;
  cliente?: string;
}

class StockOsListUseCase {
  constructor(private servicesRepository: IServiceRepository) {}

  async execute(params: StockOsListParams) {
    return this.servicesRepository.getStockOsList(
      params.type,
      params.initialDate,
      params.finalDate,
      params.channel,
      params.product,
      params.page ?? 1,
      params.limit ?? 5,
      params.search,
      params.atendente,
      params.cliente,
    );
  }
}

export { StockOsListUseCase };
