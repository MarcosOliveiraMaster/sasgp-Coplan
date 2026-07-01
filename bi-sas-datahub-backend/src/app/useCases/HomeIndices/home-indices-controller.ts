import { Request, Response } from 'express';
import { HomeIndicesUseCase } from './home-indices-use-case';

class HomeIndicesController {
  constructor(
    private homeServicesIndicesUseCase: HomeIndicesUseCase,
  ) {}

  async handler(req: Request, res: Response) {
    const { channel } = req.query;
    const homeServicesIndices = await this.homeServicesIndicesUseCase.execute(
      channel as string | undefined,
    );

    return res.status(200).json(homeServicesIndices);
  }
}

export { HomeIndicesController };
