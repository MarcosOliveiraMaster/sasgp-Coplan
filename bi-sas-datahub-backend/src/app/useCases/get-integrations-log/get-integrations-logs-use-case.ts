import { IIntegrationsRepository } from '../../repositories/interfaces/i-integrations-repository';

class GetIntegrationsLogsUseCase {
  constructor(
    private integrationsRepository: IIntegrationsRepository,
  ) {}

  async execute() {
    const logs = await this.integrationsRepository.getIntegrationsLogs();

    return logs;
  }
}

export { GetIntegrationsLogsUseCase };
