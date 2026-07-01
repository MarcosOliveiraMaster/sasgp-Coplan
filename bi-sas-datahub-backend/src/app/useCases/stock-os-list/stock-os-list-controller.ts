import { Request, Response } from 'express';
import { StockOsListUseCase } from './stock-os-list-use-case';

class StockOsListController {
  constructor(private useCase: StockOsListUseCase) {}

  async handler(req: Request, res: Response) {
    const { type, initialDate, finalDate, channel, product, page, limit, search, atendente, cliente } = req.query;

    const result = await this.useCase.execute({
      type: type as 'new' | 'finished' | 'stock' | 'accumulated',
      initialDate: initialDate as string,
      finalDate: finalDate as string,
      channel: channel as string | undefined,
      product: product ? Number(product) : undefined,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 5,
      search: search as string | undefined,
      atendente: atendente as string | undefined,
      cliente: cliente as string | undefined,
    });

    return res.status(200).json(result);
  }
}

export { StockOsListController };
