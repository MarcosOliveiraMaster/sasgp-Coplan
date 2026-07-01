import { ServiceRepository } from '../../repositories/implementations/service-repository';
import { StockOsListUseCase } from './stock-os-list-use-case';
import { StockOsListController } from './stock-os-list-controller';

const serviceRepository = new ServiceRepository();
const stockOsListUseCase = new StockOsListUseCase(serviceRepository);
const stockOsListController = new StockOsListController(stockOsListUseCase);

export { stockOsListController };
