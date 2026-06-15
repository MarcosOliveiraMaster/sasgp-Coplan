import { Request, Response } from 'express';
import { ServicesQuantityByYearUseCase } from './services-quantity-by-year-use-case';

class ServicesQuantityByYearController {
  constructor(
    private servicesQuantityByYearUseCase: ServicesQuantityByYearUseCase,
  ) {}

  async handler(req: Request, res: Response) {
    const { channel, product } = req.query;
    const result = await this.servicesQuantityByYearUseCase.execute({ channel, product });

    return res.status(200).json(result);
  }
}

export { ServicesQuantityByYearController };
