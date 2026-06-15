import { Request, Response } from 'express';
import { ListProductsUseCase } from './list-products-use-case';

class ListProductsController {
  constructor(
    private readonly listProductsUseCase: ListProductsUseCase,
  ) {}

  async handler(req: Request, res: Response) {
    const products = await this.listProductsUseCase.execute();

    return res.status(200).json(products);
  }
}

export { ListProductsController };
