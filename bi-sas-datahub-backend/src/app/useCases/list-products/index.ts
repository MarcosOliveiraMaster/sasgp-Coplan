import { ProductsRepository } from '../../repositories/implementations/products-repository';
import { ListProductsController } from './list-products-controller';
import { ListProductsUseCase } from './list-products-use-case';

const productsRepository = new ProductsRepository();
const listProductsUseCase = new ListProductsUseCase(productsRepository);
const listProductsController = new ListProductsController(listProductsUseCase);

export { listProductsController };
