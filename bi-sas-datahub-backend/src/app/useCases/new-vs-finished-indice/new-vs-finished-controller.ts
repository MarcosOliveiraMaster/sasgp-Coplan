import { Request, Response } from 'express';
import { NewVsFinishedUseCase } from './new-vs-finished-use-case';

class NewVsFinishedController {
  constructor(
    private newVsFinishedUseCase: NewVsFinishedUseCase,
  ) {}

  async handler(req: Request, res: Response): Promise<Response> {
    const channel = req.query.channel ?? null;
    const product = req.query.product ?? null;
    const year = req.query.year;

    const result = await this.newVsFinishedUseCase.execute({ year, channel, product });

    return res.status(200).json(result);
  }
}

export { NewVsFinishedController };
