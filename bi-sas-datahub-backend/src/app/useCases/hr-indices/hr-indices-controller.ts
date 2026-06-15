import { Request, Response } from 'express';
import { HrIndicesUseCase } from './hr-indices-use-case';

class HrIndicesController {
  constructor(
    private hrIndicesUseCase: HrIndicesUseCase,
  ) { }

  async handler(req: Request, res: Response) {
    const hrIndices = await this.hrIndicesUseCase.execute();

    res.status(200).json(hrIndices);
  }
}

export { HrIndicesController };
