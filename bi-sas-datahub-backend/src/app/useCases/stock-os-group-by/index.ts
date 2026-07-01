import { ServiceRepository } from '../../repositories/implementations/service-repository';
import { StockOsGroupByUseCase } from './stock-os-group-by-use-case';
import { StockOsGroupByController } from './stock-os-group-by-controller';

const serviceRepository = new ServiceRepository();
const stockOsGroupByUseCase = new StockOsGroupByUseCase(serviceRepository);
const stockOsGroupByController = new StockOsGroupByController(stockOsGroupByUseCase);

export { stockOsGroupByController };
