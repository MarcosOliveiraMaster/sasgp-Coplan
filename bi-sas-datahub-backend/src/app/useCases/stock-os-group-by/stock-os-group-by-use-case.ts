import { IServiceRepository } from '../../repositories/interfaces/i-service-repository';

interface StockOsGroupByParams {
  type: 'new' | 'finished' | 'stock' | 'accumulated';
  initialDate: string;
  finalDate: string;
  groupBy: 'responsavel' | 'cliente';
  channel?: string;
  product?: number;
  metric?: 'count' | 'sum_time';
}

class StockOsGroupByUseCase {
  constructor(private servicesRepository: IServiceRepository) {}

  async execute(params: StockOsGroupByParams) {
    return this.servicesRepository.getStockOsGroupBy(
      params.type,
      params.initialDate,
      params.finalDate,
      params.groupBy,
      params.channel,
      params.product,
      params.metric ?? 'count',
    );
  }
}

export { StockOsGroupByUseCase };
