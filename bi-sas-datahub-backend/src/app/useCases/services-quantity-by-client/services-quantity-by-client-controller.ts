import { Request, Response } from 'express';
import { ServicesQuantitiesByClientUseCase } from './services-quantity-by-client-use-case';

class ServicesQuantitiesByClientController {
  constructor(
    private servicesQuantitiesByClientUseCase: ServicesQuantitiesByClientUseCase,
  ) {}

  async handler(req: Request, res: Response) {
    const { channel, product, initialDate, finalDate } = req.query;

    const result = await this.servicesQuantitiesByClientUseCase.execute({ channel, product, initialDate, finalDate });

    return res.status(200).json(result);
  }
}

export { ServicesQuantitiesByClientController };
