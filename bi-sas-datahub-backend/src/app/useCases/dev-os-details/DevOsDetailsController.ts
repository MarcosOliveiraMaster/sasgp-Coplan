import { Request, Response } from 'express';
import { DevOsDetailsUseCase } from './DevOsDetailsUseCase';

class DevOsDetailsController {
  constructor(
    private devOsDetailsUseCase: DevOsDetailsUseCase,
  ) { }

  async handlerV2(req: Request, response: Response) {
    const { devID } = req.params;
    const { status, initialDate, finalDate, product, page, limit, search } = req.query as any;

    const devOsDetails = await this.devOsDetailsUseCase.fastExecute({
      devID: Number(devID),
      status,
      initialDate,
      finalDate,
      product,
      search,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 15,
    });

    response.json(devOsDetails);
  }
}

export { DevOsDetailsController };
