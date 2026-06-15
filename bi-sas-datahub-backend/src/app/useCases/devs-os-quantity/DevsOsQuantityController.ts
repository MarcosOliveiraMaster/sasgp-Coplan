import { Request, Response } from 'express';
import { DevsOsQuantityUseCase } from './DevsOsQuantityUseCase';

class DevsOsQuantityController {
  constructor(
    private devsOsQuantityUseCase: DevsOsQuantityUseCase,
  ) {}

  async handler(req: Request, res: Response) {
    const { year, product, client, initialDate, finalDate, status } = req.query;

    const result = await this.devsOsQuantityUseCase.execute({ year, product, client, initialDate, finalDate, status  });

    return res.json(result);
  }
}

export { DevsOsQuantityController };
