/* eslint-disable @typescript-eslint/no-explicit-any */
import { IProductsRepository } from '../../repositories/interfaces/i-products-repository';

class ListProductsUseCase {
  constructor(
    private readonly productsRepository: IProductsRepository,
  ) {}

  async execute() {
    const products = await this.productsRepository.listProducts();

    const mapProducts = products?.reduce((products: any, currentProduct: any) => {
      products[Number(currentProduct.id)] = currentProduct.nome;

      return products;
    }, {});

    return mapProducts;
  }
}

export { ListProductsUseCase };
