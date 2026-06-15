import { Request, Response } from 'express';
import { ServicesQuantitiesByProductUseCase } from './services-quantity-by-product-use-case';

class ServicesQuantitiesByProductController {
  constructor(
    private servicesQuantitiesByProductUseCase: ServicesQuantitiesByProductUseCase,
  ) {}

  async handler(req: Request, res: Response) {
    const { channel, initialDate, finalDate } = req.query;

    const result = await this.servicesQuantitiesByProductUseCase.execute({ channel, initialDate, finalDate });

    return res.status(200).json(result);
  }
}

export { ServicesQuantitiesByProductController };
