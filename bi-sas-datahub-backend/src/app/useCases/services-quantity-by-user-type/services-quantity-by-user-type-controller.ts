import { Request, Response } from 'express';
import { ServicesQuantityByUserTypeUseCase } from './services-quantity-by-user-type-use-case';

class ServicesQuantityByUserTypeController {
  constructor(
    private servicesQuantityByUserTypeUseCase: ServicesQuantityByUserTypeUseCase
  ) {}

  async handler(req: Request, res: Response): Promise<Response> {
    const { channel, product, initialDate, finalDate } = req.query;

    const servicesQuantityByUserType = await this.servicesQuantityByUserTypeUseCase.execute({ channel, product, initialDate, finalDate });

    return res.json(servicesQuantityByUserType);
  }
}

export { ServicesQuantityByUserTypeController };
