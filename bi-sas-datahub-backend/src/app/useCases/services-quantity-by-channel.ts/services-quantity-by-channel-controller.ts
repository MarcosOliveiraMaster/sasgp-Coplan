import { Request, Response } from 'express';
import { ServicesQuantityByChannelUseCase } from './services-quantity-by-channel-use-case';

class ServicesQuantityByChannelController {
  constructor(
    private servicesQuantityByChannelUseCase: ServicesQuantityByChannelUseCase,
  ) {}

  async handler(req: Request, res: Response) {
    const { product, initialDate, finalDate } = req.query;

    const result = await this.servicesQuantityByChannelUseCase.execute({ product, initialDate, finalDate });

    return res.status(200).json(result);
  }
}

export { ServicesQuantityByChannelController };
