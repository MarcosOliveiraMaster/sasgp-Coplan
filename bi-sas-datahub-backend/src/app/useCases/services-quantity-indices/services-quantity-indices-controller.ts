import { Request, Response } from 'express';
import { ServicesQuantityIndicesUseCase } from './services-quantity-indices-use-case';

class ServicesQuantityIndicesController {
  constructor(
    private servicesQuantityIndicesUseCase: ServicesQuantityIndicesUseCase,
  ) {}

  async handler(req: Request, res: Response) {
    const { channel, product, initialDate, finalDate } = req.query;

    const result = await this.servicesQuantityIndicesUseCase.execute({ channel, product, initialDate, finalDate });

    return res.status(200).json(result);
  }
}

export { ServicesQuantityIndicesController };
