import { Request, Response } from 'express';
import { HomeIndicesUseCase } from './home-indices-use-case';

class HomeIndicesController {
  constructor(
    private homeServicesIndicesUseCase: HomeIndicesUseCase,
  ) {}

  async handler(req: Request, res: Response) {
    const homeServicesIndices = await this.homeServicesIndicesUseCase.execute();

    return res.status(200).json(homeServicesIndices);
  }
}

export { HomeIndicesController };
