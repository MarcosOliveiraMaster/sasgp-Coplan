import { Request, Response } from 'express';
import { GetIntegrationsLogsUseCase } from './get-integrations-logs-use-case';

class GetIntegrationsLogsController {
  constructor(
    private getIntegrationsLogsUseCase: GetIntegrationsLogsUseCase,
  ) {}

  async handler(req: Request, res: Response) {
    const logs = await this.getIntegrationsLogsUseCase.execute();

    return res.json(logs);
  }
}

export { GetIntegrationsLogsController };
