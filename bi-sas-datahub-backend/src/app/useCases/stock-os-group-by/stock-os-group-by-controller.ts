import { Request, Response } from 'express';
import { StockOsGroupByUseCase } from './stock-os-group-by-use-case';

class StockOsGroupByController {
  constructor(private useCase: StockOsGroupByUseCase) {}

  async handler(req: Request, res: Response) {
    const { type, initialDate, finalDate, groupBy, channel, product, metric } = req.query;

    const result = await this.useCase.execute({
      type: type as 'new' | 'finished' | 'stock' | 'accumulated',
      initialDate: initialDate as string,
      finalDate: finalDate as string,
      groupBy: (groupBy as 'responsavel' | 'cliente') ?? 'responsavel',
      channel: channel as string | undefined,
      product: product ? Number(product) : undefined,
      metric: (metric as 'count' | 'sum_time') ?? 'count',
    });

    return res.status(200).json(result);
  }
}

export { StockOsGroupByController };
